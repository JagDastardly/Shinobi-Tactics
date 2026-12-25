/* modals/people */
import { NAMED_ID_BY_NAME } from "../data/shinobi.js";
import { fitMates, whyNot } from "../actions/people.js";
import React from "react";
import { describe } from "../data/looks.js";
import { faceFor, lookOfLife } from "../ui/figures.js";
import { Figure } from "../ui/look.jsx";
import { HOME_ACTS, kidBlock, marriageWord } from "../systems/family.js";
import { arcWant } from "../systems/arcs.js";
import { SERIF, T, UI } from "../core/theme.js";
import { CLAN_LORE } from "../data/villages.js";
import { MOVES, NC } from "../data/jutsu.js";
import { NAMED, TT, rankLabel } from "../data/shinobi.js";
import { isDead } from "../world/named.js";
import { AH } from "../world/calendar.js";
import { relOf } from "../world/chronicle.js";
import { AGE_STAGES, CAREERS, CAREER_LEVELS, INJURIES, RETIREMENTS, ageStage, careerLevel } from "../life/wholelife.js";
import { caseBoard } from "../world/consequences.js";
import { preVillage } from "../war/warroom.js";
import { ask } from "../systems/registry.js";
import { VILLAGE_FOUNDED, cap } from "../world/kagelines.js";
import { joinList } from "../war/greatwars.js";
import { WARRING_CLANS, vName2 } from "../world/incidents.js";
import { CELESTIAL, canonHead, headIsGone, headOf, isCelestialClan } from "../world/village.js";
import { moveCat } from "../data/lore.js";
import { STAT_KEYS, cl, maxCK, maxHP, money, power } from "../core/helpers.js";
import { OTSUTSUKI_ANCESTORS, relState } from "../life/starts.js";
import { patrolOdds } from "../adventure/patrol.js";
import { FAME_WORD, FOLK_ROLES, fameTier, folkReq, folkVillageName } from "../life/folk.js";
import { villageRoll } from "../world/histories.js";
import { CLAN_GATES, CLAN_LADDER, bornClan, clanRankIdx } from "../clans/ladder.js";
import { Bar, Chip, ON, glass } from "../ui/art.jsx";
import { Modal, Row } from "../ui/pieces.jsx";
import { grade } from "../core/grades.js";
import { backIn } from "../systems/ruin.js";

export function peopleModal(game) {
  const { modal, accent, setModal, c, folkUi, socialize, look } = game;
  return (modal === "people" && (
    <Modal title="PEOPLE YOU KNOW" accent={accent} onClose={() => setModal(null)}>
      <div className="lk-people">{[{ k: "you", n: c.name, l: lookOfLife(c) }].concat(c.spouse && c.spouse.alive !== false ? [{ n: c.spouse.name, l: faceFor(c, c.spouse), p: c.spouse, title: "Your " + (c.gender === "f" ? "husband" : "wife") }] : [], (c.kids || []).filter((k) => !k.dead).map((k) => ({ n: k.name, l: { ...faceFor(c, k), ...(k.age < 12 ? { hat: "none", carry: "none" } : {}) }, p: k, title: "Your child, " + k.age })), (c.team || []).filter((t) => t.alive).map((t) => ({ n: t.name, l: faceFor(c, t), p: t, who: "mate" })), c.sensei && c.sensei.alive ? [{ n: c.sensei.name, l: faceFor(c, c.sensei), p: c.sensei, title: "Your " + TT(c, "sensei") }] : [], c.rival ? [{ n: c.rival.name, l: faceFor(c, c.rival), p: c.rival, title: "Your rival" }] : []).slice(0, 10).map((q, i) => { const id = q.p && NAMED_ID_BY_NAME[q.p.name]; const pic = <><Figure look={q.l} w={58} h={88} /><span className="lk-n">{q.n.split(" ")[0]}</span></>; return q.p ? <button key={i} data-person={q.n} onClick={() => look({ p: { ...q.p, look: q.l }, id, who: q.who, title: q.title })} aria-label={"About " + q.n} data-hint={"Inspect|Look properly at " + q.n + "."}>{pic}</button> : <figure key={i}>{pic}</figure>; })}</div>
      <Row label={c.rogue ? "The people you left behind" : "Walk through " + folkVillageName(c)}
        sub={c.rogue ? "After dark, if you are quick and nobody sees you." : (c.folk ? c.folk.list.filter((f) => folkReq(f)).length + " of them could use your help. " : "") + "The people who live there: the cook, the teacher, the smith, the old soldier and the rest."}
        right="Visit" onClick={() => folkUi("open")} tone={accent} />
      {!c.team && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm mb-3">You have no squad. One is assigned when you pass {TT(c, "grad")}.</div>}
      {c.team && c.team.map((t, i) => (
        <Row key={i} label={t.alive ? t.name : t.name + " (deceased)"}
          sub={t.alive ? (arcWant(t) ? "Wants " + arcWant(t) : t.per || "your teammate") + " · " + relState(t.rel).n + ": " + relState(t.rel).d : "Killed in action"}
          right={t.alive ? (t.rel >= 60 ? "Confide" : "Spar") : ""}
          onClick={() => socialize(t.rel >= 60 ? "confide" : "spar", i)} disabled={!t.alive || c.actions < 1} />
      ))}
      {c.team && c.team.some((t) => t.alive) && (
        <>
          <Row label="Train as a squad" sub={fitMates(c).length ? "Formation drills with " + joinList(fitMates(c).map((t) => t.name.split(" ")[0])) + ". Everyone improves and the bonds tighten." : "Nobody can come this year. " + whyNot(c)} right="+all stats" onClick={() => socialize("squadtrain")} disabled={c.actions < 1 || !fitMates(c).length} tone={accent} />
          <Row label="Take a job as a unit" sub={fitMates(c).length ? "A real mission with " + joinList(fitMates(c).map((t) => t.name.split(" ")[0])) + ", and no Jonin beside you. How it goes depends on how close you are." : "Nobody can come this year. " + whyNot(c)} right="Squad mission" onClick={() => socialize("squadmission")} disabled={c.actions < 1 || !fitMates(c).length} />
        </>
      )}
      {c.sensei && c.sensei.alive && <Row label={c.sensei.name} sub={"Your " + TT(c, "sensei") + " · bond " + c.sensei.rel} right="Train with" onClick={() => socialize("sensei")} disabled={c.actions < 1} />}
      {c.rival && <Row label={c.rival.name} sub={"Your rival · bond " + c.rival.rel} right="Challenge" onClick={() => socialize("rival")} disabled={c.actions < 1} />}
      {c.sibling && c.sibling.alive && <Row label={c.sibling.name} sub="Your sibling" right="Train together" onClick={() => socialize("sibling")} disabled={c.actions < 1} />}
      {!c.crush && !c.spouse && c.age >= 15 && <Row label="Look for someone" sub="You have not exactly been trying." right="Find" onClick={() => setModal("family")} tone={accent} />}
      {c.crush && <Row label={c.crush.name} sub={"Seeing each other · bond " + c.crush.rel + (c.crush.rel > 70 ? " · they would say yes" : " · not there yet")} right="Spend the day" onClick={() => socialize("date")} disabled={c.actions < 1} />}
      {c.crush && c.crush.rel > 70 && c.age >= 16 && <Row label={"Propose to " + c.crush.name} sub="Make it permanent" onClick={() => socialize("marry")} disabled={c.actions < 1} />}
      {c.spouse && c.spouse.want && Object.keys(HOME_ACTS).map((k) => { const h = HOME_ACTS[k]; return h.can(c) ? <Row key={k} label={h.l(c)} sub={k === "evening" ? marriageWord(c.spouse) + "." : h.s(c)} right={k === "evening" ? "Bond " + c.spouse.rel : "Together"} onClick={() => socialize("home", k)} disabled={c.actions < 1} /> : null; })}
      {c.kids.map((k, i) => (k.estranged && !k.dead ? <Row key={"m" + i} label={"Go and see " + k.name} sub="They have stopped coming by." right="Knock" onClick={() => socialize("mend", i)} disabled={c.actions < 1} tone={T.bad} /> : null))}
      {c.spouse && <Row label={c.spouse.name} sub={"Your " + (c.gender === "f" ? "husband" : "wife") + " · " + c.kids.length + " " + (c.kids.length === 1 ? "child" : "children")} right="Have a child" onClick={() => socialize("kid")} disabled={!!kidBlock(c) || c.actions < 1} tone={c.kids.length ? null : accent} />}
      {c.kids.map((k, i) => (
        <Row key={i} label={k.name} sub={"Your child · age " + k.age + " · power " + grade((k.pw || 0)) + (k.trained ? " · trained " + k.trained + " year" + (k.trained === 1 ? "" : "s") : "")}
          right={k.age < 5 ? "Too young" : ((k.up || {}).last === c.year) ? "Taught this year" : "Train them"} onClick={() => socialize("raise", i)} disabled={k.age < 5 || c.actions < 1 || (k.up || {}).last === c.year} />
      ))}
      <Row label={c.parents.f.name} sub={c.parents.f.alive ? "Your father" : "Deceased"} disabled />
      <Row label={c.parents.m.name} sub={c.parents.m.alive ? "Your mother" : "Deceased"} disabled />
      {c.clan === "Otsutsuki" && (
        <>
          <div style={{ color: T.epic, letterSpacing: ".2em", fontSize: 12 }} className="mt-4 mb-1 font-bold">LINEAGE</div>
          <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">Every one of them is long dead. None of them stopped being your blood for it.</div>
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
    const mine = c.clanMembers[c.clan] || [];
    return (
      <Modal wide title="CLAN MEMBERS" accent={accent} onClose={() => setModal(null)}>
        {c.clan !== "Civilian-born" && (
          <>
            <div style={{ color: accent, letterSpacing: ".2em", fontSize: 12 }} className="mb-2 font-bold">THE {c.clan.toUpperCase()}, YOUR OWN</div>
            <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">{mine.filter((m) => m.alive).length} on the roll. Head: {isLeader(c) ? "you" : headOf(c, c.clan)}.</div>
            {["Clan Head", "War Captain", "Warrior", "Blooded", "Untested"].map((role) => {
              const list = mine.filter((m) => m.role === role && m.alive);
              if (!list.length) return null;
              return (
                <div key={role} className="mb-2">
                  <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".2em" }} className="mb-1 font-bold">{role.toUpperCase()}{list.length > 1 ? "S" : ""}</div>
                  {list.map((m, i) => (
                    <div key={i} className="flex justify-between" style={{ fontFamily: SERIF, fontSize: 12, color: T.soft }}>
                      <span>{role === "Clan Head" && isLeader(c) ? c.name + " (you)" : m.name}</span>
                      <span style={{ color: T.dim }}>age {m.age} · power {grade(m.pw)}</span>
                    </div>
                  ))}
                </div>
              );
            })}
          </>
        )}
        <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="mt-4 mb-2 font-bold">THE OTHER CLANS</div>
        {WARRING_CLANS.filter((x) => x !== c.clan).map((x) => {
          const ext = c.extinct.includes(x), brk = c.broken.includes(x);
          const allied = c.rule.allies.includes(x), atWar = c.war && c.war.foeClan === x;
          const done = c.hunted[x] || 0;
          return (
            <Row key={x} label={"The " + x}
              sub={ext ? "Extinct. Not one of them left." : brk ? "Broken and scattered: " + done + " of 3 nests found" : atWar ? "At war with you, under " + headOf(c, x) : allied ? "Sworn to you, under " + headOf(c, x) : "Led by " + headOf(c, x)}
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
  const { modal, accent, c, setModal, setLifeTab, lifeTab, lifeUi, caseGuess, setCaseGuess, v11Act } = game;
  return (modal === "life" && (() => {
    const G = accent;
    const H = ({ children, col }) => <div style={{ color: col || T.dim, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mt-4 mb-2">{children}</div>;
    const inj = c.injuries || [];
    const stage = ageStage(c);
    const Cd = c.career && CAREERS.find((x) => x.id === c.career.id);
    const open = (c.cases || []).filter((x) => !x.done && !x.cold);
    const coldCases = (c.cases || []).filter((x) => !x.done && x.cold);
    const closed = (c.cases || []).filter((x) => x.done).slice(-6).reverse();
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
              <div style={{ color: G, letterSpacing: ".22em", fontSize: 12 }} className="font-bold">AGE {c.age} {"·"} {stage.toUpperCase()}</div>
              <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 13, marginTop: 4 }}>{AGE_STAGES[stage]}</div>
              <div style={{ color: T.dim, fontSize: 12, marginTop: 6 }}>
                {c.age >= 45 ? "Speed, strength and taijutsu are slipping a little every year. " : "Nothing is slipping yet. "}
                {c.age >= 40 ? "Your judgment keeps improving. " : ""}{c.age >= 50 && !c.rogue ? "Your name carries more weight every year." : ""}
              </div>
            </div>
            <H col={G}>LASTING INJURIES</H>
            {!inj.length && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">None. A bad enough fight can leave something that does not heal by itself.</div>}
            {inj.map((x) => {
              const I = INJURIES.find((y) => y.id === x.id); if (!I) return null;
              const cut = c.career && c.career.id === "medic" ? 0.5 : 1;
              return (
                <div key={x.id} style={{ background: T.panel2, border: "1px solid " + (x.treated ? T.line : T.blood + "55"), borderRadius: 10 }} className="p-3 mb-2">
                  <div className="flex justify-between items-baseline gap-2"><span style={{ fontFamily: SERIF, fontSize: 14 }} className="font-bold">{I.n}</span><span style={{ color: T.dim, fontSize: 12 }}>since {x.y}{x.treated ? " · treated " + x.treated : ""}</span></div>
                  <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }}>{I.seen}</div>
                  <div style={{ color: T.dim, fontSize: 12 }}>{Object.entries(I.fx).map(([k2, v2]) => (v2 > 0 ? "+" : "") + v2 + " " + k2).join(", ")}</div>
                  {!x.treated && I.heal && <Row label={I.heal === "prosthetic" ? "A prosthetic" : "Medic-nin treatment"} sub={(I.heal === "prosthetic" ? "Good work, and mostly reliable. " : "A season of treatment. It does not always take. ") + money(Math.round((I.heal === "prosthetic" ? 280000 : 180000) * cut)) + (cut < 1 ? " (half, because you work at the hospital)" : "") + "."} right="Treat" onClick={() => lifeUi("treat", x.id, I.heal)} disabled={c.actions < 1} />}
                  {!I.heal && <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12 }}>Some things are not treated. They are carried.</div>}
                </div>
              );
            })}
          </>
        )}

        {lifeTab === "work" && (
          <>
            <p style={{ color: T.soft, fontFamily: SERIF }} className="text-sm mb-2">A profession runs beside your missions, pays every year, and does not depend on your knees. You can have one at a time.</p>
            {Cd && (
              <div style={{ ...glass(G) }} className="p-3.5 mb-3">
                <div style={{ color: G, letterSpacing: ".22em", fontSize: 12 }} className="font-bold">YOUR PROFESSION</div>
                <div style={{ fontFamily: SERIF, fontSize: 17 }} className="font-bold">{CAREER_LEVELS[careerLevel(c.career)]} {Cd.n.toLowerCase()}</div>
                <div style={{ color: T.dim, fontSize: 12 }}>Since {c.career.since} {"·"} {c.career.xp || 0} years at it {"·"} {careerLevel(c.career) < 2 ? "next level at " + (careerLevel(c.career) === 0 ? 4 : 10) + " years" : "a master of it"}</div>
                <Row label={"Work as " + (/^[aeiou]/i.test(Cd.n) ? "an " : "a ") + Cd.n.toLowerCase()} sub={Cd.d} right="Work" onClick={() => lifeUi("work")} disabled={c.actions < 1} tone={G} />
                <Row label="Put it down" sub="Walk away from the work." right="Quit" onClick={() => lifeUi("quit")} />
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
                <div style={{ color: G, letterSpacing: ".22em", fontSize: 12 }} className="font-bold">RETIRED SINCE {c.retiredLife.since}</div>
                <div style={{ fontFamily: SERIF, fontSize: 16 }} className="font-bold">{(RETIREMENTS.find((x) => x.id === c.retiredLife.id) || {}).n}</div>
                <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5, marginTop: 4 }}>{(RETIREMENTS.find((x) => x.id === c.retiredLife.id) || {}).d} Retired is not gone. Your students visit, the village asks your advice, and one day somebody may come to the door before dawn and ask for you by name.</div>
              </div>
            ) : c.age < 35 ? (
              <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">You are {c.age}. Nobody retires at {c.age}. Come back at thirty-five, if you are still alive.</div>
            ) : c.rogue ? (
              <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">Missing-nin do not retire. They stop being hunted, or they do not.</div>
            ) : (
              <>
                <p style={{ color: T.soft, fontFamily: SERIF }} className="text-sm mb-2">You can hand the headband in. The world does not stop needing you, but it stops expecting you, and that is a different life.</p>
                {RETIREMENTS.map((r) => <Row key={r.id} label={r.n} sub={r.d + " About " + money(r.income) + " a year." + (r.need && !r.need(c) ? " · not open to you" : "")} right="Retire" onClick={() => lifeUi("retire", r.id)} disabled={(r.need && !r.need(c)) || c.actions < 1} />)}
              </>
            )}
          </>
        )}

        {lifeTab === "cases" && (
          <>
            <p style={{ color: T.soft, fontFamily: SERIF }} className="text-sm mb-2">Each clue rules out an explanation. You can act before you are sure, and you can be wrong.</p>
            {!open.length && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">No open cases. They find you more often if you work in interrogation, intelligence, the Times or ANBU.</div>}
            {open.map((cs) => {
              const left = cs.options.filter((o) => !cs.ruled.includes(o));
              const g = caseGuess[cs.id] || (left.length === 1 ? left[0] : null);
              const bd = caseBoard({ ...cs, poi: cs.poi, ev: cs.ev });
              const EVC = { "\u2713": T.good, "?": T.gold, "\u2717": T.blood };
              return (
                <div key={cs.id} style={{ background: T.panel2, border: "1px solid " + G + "55", borderRadius: 10 }} className="p-3 mb-2">
                  <div style={{ fontFamily: SERIF, fontSize: 14.5 }} className="font-bold">{cs.t}</div>
                  <div style={{ color: T.dim, fontSize: 12 }}>{vName2(cs.where)} {"·"} opened {cs.year}{cs.reopened ? " · reopened " + cs.reopened : ""}{cs.by && cs.by !== c.name ? " · first worked by your " + (relOf(c, cs.by) || "family") : ""}</div>
                  <div className="grid gap-3 mt-2" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
                    <div>
                      <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".16em" }} className="font-bold mb-1">OPEN INVESTIGATIONS</div>
                      {bd.poi.map((p2) => <div key={p2.o} style={{ fontSize: 12, fontFamily: SERIF, color: cs.ruled.includes(p2.o) ? T.dim : T.text, textDecoration: cs.ruled.includes(p2.o) ? "line-through" : "none" }}>{p2.n} <span style={{ color: T.dim, fontSize: 12 }}>({p2.o})</span></div>)}
                    </div>
                    <div>
                      <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".16em" }} className="font-bold mb-1">EVIDENCE</div>
                      {!bd.ev.length && <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12 }}>Nothing on the board yet.</div>}
                      {bd.ev.map((e2, i) => <div key={i} className="flex gap-1.5" style={{ fontSize: 12, fontFamily: SERIF }}><b style={{ color: EVC[e2.s] || T.dim, width: 12, flexShrink: 0 }}>{e2.s}</b><span style={{ color: T.soft }}>{e2.t} <span title="How do I know this?" style={{ color: T.dim, fontSize: 12, letterSpacing: ".06em", border: "1px solid " + T.line, borderRadius: 3, padding: "0 4px", fontFamily: UI }}>{e2.src || "Personal observation"}</span></span></div>)}
                    </div>
                  </div>
                  <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".16em" }} className="font-bold mt-2 mb-1">POSSIBLE EXPLANATIONS</div>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {cs.options.map((o) => {
                      const out = cs.ruled.includes(o);
                      return <button key={o} disabled={out} onClick={() => setCaseGuess((m) => ({ ...m, [cs.id]: o }))} style={{ background: g === o ? G : T.s0, color: g === o ? ON() : out ? T.dim : T.soft, border: "1px solid " + T.line, borderRadius: 99, textDecoration: out ? "line-through" : "none", opacity: out ? .5 : 1 }} className="px-2.5 py-1 text-xs">{o}</button>;
                    })}
                  </div>
                  <Row label="Keep digging" sub="A season on it. Might turn up a clue; might not." right="Investigate" onClick={() => lifeUi("investigate", cs.id)} disabled={c.actions < 1} tone={G} />
                  <Row label={"Expose it" + (g ? ": " + g : "")} sub={g ? "Make it public. If you are right, everybody knows. If you are wrong, everybody knows that too." : "Pick an explanation first."} right="Expose" onClick={() => lifeUi("close", cs.id, { how: "expose", guess: g })} disabled={!g || c.actions < 1} />
                  <Row label={"Report it quietly" + (g ? ": " + g : "")} sub="Take it to ANBU and let them deal with it." right="Report" onClick={() => lifeUi("close", cs.id, { how: "report", guess: g })} disabled={!g || c.actions < 1} />
                  <Row label="Bury it" sub="Somebody will pay you to. You will know it was wrong." right="Bury" onClick={() => lifeUi("close", cs.id, { how: "bury", guess: g })} disabled={c.actions < 1} tone={T.blood} />
                </div>
              );
            })}
            {coldCases.length > 0 && <H col={T.dim}>COLD INVESTIGATIONS</H>}
            {coldCases.map((cs) => <Row key={cs.id} label={cs.t + ", " + vName2(cs.where)} sub={"Opened " + cs.year + ", cold since " + cs.cold + ". " + cs.ruled.length + " explanation" + (cs.ruled.length === 1 ? "" : "s") + " ruled out."} right="Reopen" onClick={() => v11Act("reopen", cs.id)} disabled={c.actions < 1} />)}
            {closed.length > 0 && <H>CLOSED</H>}
            {closed.map((cs) => <div key={cs.id} style={{ color: T.dim, fontFamily: SERIF, fontSize: 12 }}>{cs.done}: {cs.t}, {vName2(cs.where)}: {cs.how === "bury" ? "buried": cs.how === "report" ? "reported quietly": "exposed"}{cs.guess && cs.how !== "bury" ? " as " + cs.guess: ""}.</div>)}
          </>
        )}
      </Modal>
    );
  })());
}

export function myclanModal(game) {
  const { modal, c, setModal } = game;
  return (modal === "myclan" && bornClan(c) && isCelestialClan(c) && (() => {
    /* who else there has ever been, and what became of them */
    const line = [
      ["kaguya", "Ate the fruit of the tree herself and stopped asking anybody's permission about anything afterwards."],
      ["isshiki", "Came down with her and was left for dead by her. Spent a thousand years being patient about it."],
      ["momoshiki", "Came for the harvest and treated the whole of it as a transaction."],
      ["urashiki", "Came for the same thing and was greedier and worse at it."],
    ];
    const alive = (id) => NAMED[id] && !isDead(c, id);
    const ch = c.otsu || 0;
    return (
      <Modal wide title="THE CELESTIAL LINE" accent={T.epic} onClose={() => setModal(null)}>
        <div style={{ ...glass(T.epic) }} className="p-4 mb-3">
          <div style={{ fontFamily: SERIF, fontSize: 24, lineHeight: 1 }} className="font-bold">The Otsutsuki</div>
          <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 13, lineHeight: 1.5, marginTop: 6 }}>
            There is no roll of your house. There is no compound, no elders, no captains and nobody to be graded by. There
            have only ever been a handful of you in the whole of creation, and most of those are dead, sealed, or on the moon.
            You are not climbing anything. You already outrank every living thing on this world and the only question left is
            what you intend to do about it.
          </div>
          <div className="flex gap-2 mt-3 flex-wrap">
            <div style={{ flex: 1, minWidth: 130, background: T.ink, border: "1px solid " + T.epic + "44", borderRadius: 10 }} className="px-3 py-2">
              <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".16em" }}>CELESTIAL CHAKRA</div>
              <div style={{ color: T.epic, fontVariantNumeric: "tabular-nums" }} className="text-lg font-bold">{ch}</div>
            </div>
            <div style={{ flex: 1, minWidth: 130, background: T.ink, border: "1px solid " + T.line, borderRadius: 10 }} className="px-3 py-2">
              <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".16em" }}>THE FRUIT</div>
              <div style={{ color: c.fruit ? T.gold : T.dim }} className="text-sm font-bold">{c.fruit ? "Eaten" : "Not yet"}</div>
            </div>
            <div style={{ flex: 1, minWidth: 130, background: T.ink, border: "1px solid " + T.line, borderRadius: 10 }} className="px-3 py-2">
              <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".16em" }}>YOUR EYES</div>
              <div style={{ color: T.blood }} className="text-sm font-bold">{c.eye ? (c.eye.rinnegan ? "Rinnegan" : c.eye.tenseigan ? "Tenseigan" : c.eye.t || "Byakugan") : "Byakugan"}</div>
            </div>
          </div>
        </div>
        <div style={{ color: T.dim, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mb-2">THE OTHERS OF YOUR BLOOD</div>
        {line.map(([id, what]) => (
          <div key={id} className="py-2.5" style={{ borderBottom: "1px solid rgba(255,255,255,.05)" }}>
            <div className="flex justify-between items-baseline gap-2 flex-wrap">
              <span style={{ fontFamily: SERIF, fontSize: 14 }} className="font-bold">{NAMED[id] ? NAMED[id].name : id}</span>
              <span style={{ color: alive(id) ? T.epic : T.dim, fontSize: 12, letterSpacing: ".14em", fontWeight: 700 }}>
                {alive(id) ? "STILL OUT THERE" : "ACCOUNTED FOR"}
              </span>
            </div>
            <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12, lineHeight: 1.45, marginTop: 2 }}>{what}</div>
          </div>
        ))}
        <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mt-3">
          Hagoromo and Hamura are beyond reach of this record. Everything any shinobi alive can do traces back to the two of them.
        </div>
        {(() => { const lore = CLAN_LORE[CELESTIAL]; return lore ? (
          <>
            <div style={{ color: T.dim, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mt-4 mb-2">ORIGIN</div>
            <div style={{ ...glass() }} className="p-3.5">
              <div style={{ color: T.gold, fontSize: 12 }} className="mb-2">{lore.seat}</div>
              <div style={{ fontFamily: SERIF, fontSize: 13, lineHeight: 1.5, color: T.soft }}>{lore.past}</div>
            </div>
          </>
        ) : null; })()}
        <button onClick={() => { setModal(null); setTimeout(() => setModal("otsu"), 120); }}
          style={{ background: T.epic + "22", border: "1px solid " + T.epic, color: T.epic, borderRadius: 10 }}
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
                Head of the house: <b style={{ color: c.clanHeadIsYou ? T.gold : T.soft }}>{head}{c.clanHeadIsYou ? " (you)" : ""}</b>
                {canon && !c.clanHeadIsYou ? ", and the histories are not done with them yet" : ""}
              </div>
            </div>
            <div className="text-right">
              <div style={{ color: T.epic, fontSize: 12, letterSpacing: ".2em", fontWeight: 800 }}>{(c.clanRole || "Untested").toUpperCase()}</div>
              <div style={{ color: T.dim, fontSize: 12 }}>standing in the house {c.clanStanding || 0}</div>
            </div>
          </div>
          <div className="flex gap-1.5 mt-3">
            {CLAN_LADDER.map((r, i) => (
              <div key={r} style={{ flex: 1, textAlign: "center", padding: "5px 3px", borderRadius: 8,
                background: i <= idx ? T.epic + "22" : "rgba(255,255,255,.03)",
                border: "1px solid " + (i === idx ? T.epic : i < idx ? T.epic + "44" : "rgba(255,255,255,.07)"),
                color: i <= idx ? T.text : T.dim, fontSize: 12, fontWeight: 700, letterSpacing: ".06em" }}>{r}</div>
            ))}
          </div>
          {c.house && <button className="self-link" data-do="compound" onClick={() => setModal("compound")} style={{ border: "1px solid " + T.epic, background: T.epic + "1f", color: T.text, marginTop: 10 }}><span><b>The compound</b></span></button>}
          {gate && !c.clanHeadIsYou && (
            <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mt-2.5">
              To be named <b style={{ color: T.soft }}>{gate.to}</b>: {gate.d} They want {gate.need} standing in the house (you have {c.clanStanding || 0}) and enough power to be worth the risk ({grade(gate.pw)}, you are {grade(pw)}).
            </div>
          )}
          {idx === 3 && !c.clanHeadIsYou && (
            <div style={{ color: T.gold, fontFamily: SERIF }} className="text-xs mt-2.5">
              You are a War Captain. The seat comes to you when {head} dies or stands down, if the elders rate you above the other captains when it happens.
            </div>
          )}
        </div>
        {!c.clanHeadIsYou && (
          <>
            <div style={{ color: T.dim, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mb-2">SERVING THE HOUSE</div>
            {c.age < 6 ? (
              <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">
                You are {c.age}. Nobody in this house is going to hand you anything yet. They are still deciding whether you are going to be any use.
              </div>
            ) : (
              <>
                <Row label="Do the work nobody wants" sub={c.age < 10 ? "Sweeping the hall, carrying water, sitting where you are put. The elders keep count of who turns up." : "Escorts, patrols, funerals. Unglamorous, reliable, and the elders keep count of who turns up."} right="+standing" onClick={() => bornClanAct("serve")} disabled={c.actions < 1} />
                <Row label="Take a contract in the clan's name" sub={c.rank < 2 ? "You are not a shinobi yet. Graduate first and they will let you carry the name into the field." : "Higher risk, and they talk about it in the hall afterwards. Or they talk about the other thing."} right="+9 to 16" onClick={() => bornClanAct("prove")} disabled={c.actions < 1 || c.rank < 2} tone={c.rank >= 2 ? T.gold : null} />
                <Row label="Put a case to the elders" sub={c.age < 12 ? "They will listen politely to a child and do the opposite. Come back older." : "Argue for something the house should be doing. Intellect " + grade(c.stats.int) + "."} right="+standing" onClick={() => bornClanAct("elders")} disabled={c.actions < 1 || c.age < 12} />
                {idx >= 2 && <Row label="Call out a War Captain" sub="Take a captaincy the direct way, in front of everyone who shares your name. Lose, and the whole house will have seen it." right="Challenge" onClick={() => bornClanAct("challenge")} disabled={c.actions < 1 || c.rank < 3} tone={T.blood} />}
              </>
            )}
          </>
        )}
        {c.clanHeadIsYou && <div style={{ color: T.soft, fontFamily: SERIF }} className="text-sm mb-3">The house is yours. What it does next is on you.</div>}
        {(() => {
          /* where the name came from, which the game knew and never said */
          const lore = CLAN_LORE[c.clan];
          if (!lore) return null;
          return (
            <>
              <div style={{ color: T.dim, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mt-4 mb-2">THE HISTORY OF THE HOUSE</div>
              <div style={{ ...glass() }} className="p-3.5 mb-3">
                <div style={{ color: T.gold, fontSize: 12, letterSpacing: ".06em" }} className="mb-2">{lore.seat}</div>
                <div style={{ fontFamily: SERIF, fontSize: 13, lineHeight: 1.5, color: T.soft }}>{lore.past}</div>
                {lore.names && lore.names.length ? (
                  <>
                    <div style={{ borderTop: "1px solid " + T.line, margin: "11px 0 9px" }} />
                    <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mb-2">FAMOUS MEMBERS</div>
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
        <div style={{ color: T.dim, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mt-4 mb-2">CLAN ROLL</div>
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
                <div style={{ color: T.gold, fontSize: 12, letterSpacing: ".2em", fontWeight: 800 }}>STRONGEST IN THE VILLAGE</div>
                <div style={{ fontFamily: SERIF, fontSize: 15 }} className="font-bold">{roll2.strongest.name}{roll2.strongest.you ? " (you)" : ""}</div>
                <div style={{ color: T.dim, fontSize: 12 }}>{roll2.strongest.note} · power {grade(roll2.strongest.pw)}</div>
              </div>
            )}
          </div>
        </div>
        {roll2.rows.map((row) => (
          <div key={row.rank} className="mb-3">
            <div className="flex items-baseline justify-between mb-1.5">
              <div style={{ color: T.soft, fontSize: 12, letterSpacing: ".22em" }} className="font-bold">{row.rank.toUpperCase()}</div>
              <div style={{ color: T.dim, fontSize: 12 }}>{row.count} on the roll <span style={{ opacity: .6 }}>· age · power</span></div>
            </div>
            {row.people.length ? row.people.map((p2, i) => (
              <div key={i} className="flex justify-between items-center py-1.5" style={{ borderBottom: "1px solid rgba(255,255,255,.05)", fontSize: 12 }}>
                <span style={{ fontFamily: SERIF, color: p2.you ? T.gold : T.text }}>{p2.name}{p2.you ? ", you" : ""}</span>
                <span className="flex items-center gap-2">
                  <span style={{ color: T.dim, fontSize: 12 }}>{p2.note}</span>
                  <span title="age" style={{ color: p2.age == null ? T.line : T.dim, fontSize: 12, fontVariantNumeric: "tabular-nums", minWidth: 24, textAlign: "right" }}>{p2.age == null ? "\u2014" : p2.age}</span>
                  <span style={{ color: T.soft, fontSize: 12, fontVariantNumeric: "tabular-nums", minWidth: 26, textAlign: "right" }}>{grade(p2.pw)}</span>
                  <span style={{ width: 42, height: 3, background: "rgba(0,0,0,.5)", borderRadius: 99, display: "inline-block" }}>
                    <span style={{ display: "block", width: cl(p2.pw) + "%", height: "100%", background: p2.you ? T.gold : accent, borderRadius: 99 }} />
                  </span>
                </span>
              </div>
            )) : <div style={{ color: T.dim, fontSize: 12, fontStyle: "italic" }}>No names you would know. {row.count} of them all the same.</div>}
          </div>
        ))}
      </Modal>
    );
  })());
}

export function studentsModal(game) {
  const { modal, c, accent, setModal, studentAct } = game;
  return (modal === "students" && (() => {
    const live = (c.students || []).filter((x) => x.alive);
    return (
      <Modal wide title={(c.studentSquad || "YOUR CELL").toUpperCase()} accent={accent} onClose={() => setModal(null)}>
        {(c.formerStudents || []).length > 0 && (
          <div style={{ ...glass(), marginBottom: 14 }} className="p-3.5">
            <div style={{ color: T.gold, fontSize: 12, letterSpacing: ".22em" }} className="font-bold mb-2">FORMER STUDENTS</div>
            {(c.formerStudents || []).slice(-9).reverse().map((f, i) => (
              <div key={i} className="py-1.5" style={{ borderBottom: "1px solid rgba(255,255,255,.05)" }}>
                <div className="flex justify-between items-baseline">
                  <span style={{ fontFamily: SERIF, fontSize: 13 }}>{f.name}</span>
                  <span style={{ color: T.dim, fontSize: 12 }}>{f.rank} · left {AH(f.year)}</span>
                </div>
                <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12, lineHeight: 1.35 }}>{f.fate}.{(f.path || []).length ? " Since then: " + f.path.slice(-2).map((p2) => p2.t + " (" + p2.y + ")").join(", ") + "." : ""}{f.why ? " " + f.why : ""}</div>
              </div>
            ))}
          </div>
        )}
        {!c.students ? (
          <>
            <p style={{ color: T.soft, fontFamily: SERIF }} className="text-sm mb-3">
              A jonin with a cell of their own is how the village makes the next generation. Three twelve-year-olds who think they are ready.
            </p>
            <Row label="Take a genin cell" sub="Three from the Academy. They are yours to make or waste." right="Accept" onClick={() => studentAct("take")} disabled={c.actions < 1 || c.rank < 4} tone={T.gold} />
            {c.rank < 4 && <div style={{ color: T.dim }} className="text-xs mt-1">You have to be {rankLabel(c, 4)} before they will give you anyone.</div>}
          </>
        ) : (
          <>
            <div style={{ ...glass(accent) }} className="p-3.5 mb-3">
              <div className="flex justify-between items-baseline mb-2">
                <div style={{ color: accent, fontSize: 12, letterSpacing: ".22em" }} className="font-bold">{c.studentTitled ? "THEY EARNED THE NAME" : "YOUR STUDENTS"}</div>
                <div style={{ color: T.dim, fontSize: 12 }}>{c.studentYears || 0} year{(c.studentYears || 0) === 1 ? "" : "s"} under you</div>
              </div>
              {(c.students || []).map((st, i) => (
                <div key={i} className="flex items-center justify-between py-1.5" style={{ borderBottom: "1px solid rgba(255,255,255,.05)", opacity: st.alive ? 1 : .45 }}>
                  <span style={{ fontFamily: SERIF, fontSize: 13 }}>{st.name} <span style={{ color: T.dim, fontSize: 12 }}>{st.rank || "Genin"}</span>{st.alive ? "" : ", killed in the field"}</span>
                  <span className="flex items-center gap-2">
                    <span style={{ width: 54, height: 4, background: "rgba(0,0,0,.5)", borderRadius: 99, display: "inline-block" }}>
                      <span style={{ display: "block", width: cl(st.pw) + "%", height: "100%", background: accent, borderRadius: 99 }} />
                    </span>
                    <span style={{ color: T.dim, fontSize: 12, width: 22, textAlign: "right" }}>{grade(st.pw)}</span>
                  </span>
                </div>
              ))}
              {c.studentEarn && !c.studentTitled && (
                <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mt-2">
                  Nobody has heard of them yet. That changes in the field, not in the classroom.
                </div>
              )}
            </div>
            <Row label="Drill them" sub="Formations, fundamentals, the same correction four times. Slow and it works." right="+3 to 7 each" onClick={() => studentAct("drill")} disabled={c.actions < 1 || !live.length} />
            <Row label="Take them into the field" sub="Something real. They come back further along, or one of them does not come back." right="Risk" onClick={() => studentAct("field")} disabled={c.actions < 1 || !live.length} tone={T.blood} />
            <Row label="Teach one of them what you know" sub="Pick your best and hand them something of yours. They keep it for good." right="+10 to 18" onClick={() => studentAct("pass")} disabled={c.actions < 1 || !live.length} tone={T.gold} />
          </>
        )}
      </Modal>
    );
  })());
}

export function folkModal(game) {
  const { modal, c, accent, setModal, folkUi } = game;
  return (modal === "folk" && (() => {
    const F = c.folk;
    const tier = fameTier(c);
    const Vn = folkVillageName(c);
    const statName = (k) => (STAT_KEYS.find((x) => x[0] === k) || [k, k])[1];
    const bondWord = (b) => (b >= 80 ? "like family" : b >= 60 ? "close" : b >= 35 ? "friendly" : b >= 15 ? "knows you" : "barely knows you");
    return (
      <Modal wide title={c.rogue ? "THE PEOPLE YOU LEFT" : Vn.toUpperCase()} accent={accent} onClose={() => setModal(null)}>
        <p style={{ color: T.soft, fontFamily: SERIF }} className="text-sm mb-3">
          {c.rogue
            ? "You cannot walk these streets in daylight any more. You can still see people after dark if you are quick, and if nobody recognises you."
            : "In the street you are " + FAME_WORD[tier] + ". Stopping by costs nothing, once a year each. Helping with what they ask takes an action."}
        </p>
        {!F && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">Nobody here knows you yet.</div>}
        {F && F.list.map((f) => {
          const R2 = FOLK_ROLES[f.role];
          const r = c.rogue ? null : folkReq(f);
          const seen = f.seen === c.year;
          const up = f.bond >= R2.perk;
          return (
            <div key={f.id} style={{ background: T.panel2, border: "1px solid " + (up ? T.gold + "66" : T.line), borderRadius: 12 }} className="p-3 mb-2 sl-folk">
              <div className="flex justify-between items-start gap-2">
                <div className="min-w-0">
                  <div className="font-bold text-sm">{f.name} <span style={{ color: T.dim, fontWeight: 500 }}>{"·"} {R2.s}{f.role === "apprentice" && f.rank ? " (" + ["", "genin", "chunin", "jonin"][f.rank] + ")" : ""} {"·"} {f.age}</span></div>
                  <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12 }}>{cap(preVillage(c) ? R2.pre : R2.n)}.</div>
                </div>
                <button onClick={() => folkUi("visit", f.id)} disabled={seen}
                  style={{ flexShrink: 0, background: seen ? "transparent" : accent + "22", border: "1px solid " + (seen ? T.line : accent), color: seen ? T.dim : accent, borderRadius: 99, fontSize: 12 }}
                  className="px-3 py-1 font-bold sl-folk-visit">{seen ? "Seen this year" : c.rogue ? "Visit after dark" : "Stop by"}</button>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <div style={{ flex: 1 }}><Bar v={f.bond} max={100} col={up ? T.gold : accent} h={5} /></div>
                <span style={{ color: up ? T.gold : T.dim, fontSize: 12 }}>{bondWord(f.bond)}</span>
              </div>
              <div style={{ color: up ? T.gold : T.dim, fontSize: 12 }} className="mt-1">{up ? "✓ " + R2.pd : "At " + R2.perk + ": " + R2.pd}</div>
              {r && (
                <div className="mt-2">
                  <Row label={r.n} sub={r.d + (r.stat ? " " + statName(r.stat) + " " + grade(c.stats[r.stat]) + ", about " + Math.round(patrolOdds(c, r.stat, r.dc)) + "%." : r.fight ? " A fight." : "")}
                    right="Help" onClick={() => folkUi("help", f.id)} disabled={c.actions < 1} tone={r.min >= 3 ? T.gold : accent} />
                </div>
              )}
            </div>
          );
        })}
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
          <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="mb-2">EPITHETS</div>
          <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">
            Every one of these was earned, not chosen. Pick which one you actually answer to, or let the world decide for you.
          </div>
          {c.epithets.map((e, i) => (
            <Row key={i} label={e} sub={c.epithetPicked && c.epithet === e ? "This is what you go by" : "Earned, not currently in use"}
              right={c.epithetPicked && c.epithet === e ? "In use" : "Use this"}
              onClick={() => chooseEpithet(e)} disabled={c.epithetPicked && c.epithet === e} tone={c.epithetPicked && c.epithet === e ? T.gold : null} />
          ))}
          <Row label="Let the world decide" sub="Whatever you have earned most recently, or most loudly, becomes what they call you, automatically, same as before you started picking."
            right={!c.epithetPicked ? "In use" : "Use"} onClick={() => chooseEpithet(null)} disabled={!c.epithetPicked} tone={!c.epithetPicked ? T.gold : null} />
        </div>
      )}
      <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="mb-2">JUTSU ({c.jutsu.length})</div>
      {c.jutsu.length === 0 && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">You have not learned a single technique yet.</div>}
      {["LEGENDARY", "Ninjutsu", "Taijutsu", "Illusion", "Transformation", "Defence", "Evasion", "Support", "Healing", "Technique"].map((cat) => {
        const list = c.jutsu.filter((j) => moveCat(MOVES[j]).t === cat);
        if (!list.length) return null;
        return (
          <div key={cat} className="mb-3">
            <div style={{ color: moveCat({ tier: cat === "LEGENDARY" ? 6 : 0, kind: cat === "Taijutsu" ? "tai" : cat === "Illusion" ? "gen" : cat === "Healing" ? "heal" : "nin" }).c, fontSize: 12, letterSpacing: ".15em" }} className="mb-1 font-bold">{cat} ({list.length})</div>
            <div className="flex flex-wrap gap-2">
              {list.map((j, i) => { const m = MOVES[j]; return <span key={i} data-skill={j} tabIndex={0}><Chip col={m && m.tier >= 6 ? T.gold : m && m.nature ? NC[m.nature] : T.text}>{j}{m && m.pow ? " · " + m.pow : ""}</Chip></span>; })}
            </div>
          </div>
        );
      })}
    </Modal>
  ));
}
