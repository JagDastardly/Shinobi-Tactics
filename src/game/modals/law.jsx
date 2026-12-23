/* modals/law */
import React from "react";
import { SERIF, T } from "../core/theme.js";
import { VILLAGES } from "../data/villages.js";
import { eraOf, rankLabel } from "../data/shinobi.js";
import { AH } from "../world/calendar.js";
import { summitGuards, summitHeat, summitLive } from "../law/summit.js";
import { BENCH_SEATS, RIDERS, SENTENCES, benchSeat, chargeOf, executionOf, riderSev, roleOf } from "../law/tribunal.js";
import { AKATSUKI_PROTOCOLS, VAULT_ALERT_OPTS, VAULT_CODES, VAULT_DESIG, VAULT_RINGS, VAULT_WARDEN, WARRANTS,
  indictRoster, vDesig, vaultCode, vaultDesig, vaultInit } from "../law/vault.js";
import { AMNESTY_REASONS, DOCTRINES, IRON, IRON_ACCORDS, IRON_POSTS, IRON_SCANDALS, PETITION_GROUNDS, TREATY_PROVS,
  accordOn, ironConflicts, ironFindings, ironInit, ironKind, ironMood, ironNations, ironPostName, ironRecord,
  ironRulings, ironTrustAvg, ironWorthy, partyLabel, staffFrom, staffOf, staffSecret } from "../law/scales.js";
import { cap, villageExists } from "../world/kagelines.js";
import { joinList } from "../war/greatwars.js";
import { homeName, vName2 } from "../world/incidents.js";
import { headOf, liveClans } from "../world/village.js";
import { cl, money, power } from "../core/helpers.js";
import { COURT_POSTS, DAIMYO_ACTS } from "../world/court.js";
import { ON, glass } from "../ui/art.jsx";
import { Modal, Row } from "../ui/pieces.jsx";
import { grade } from "../core/grades.js";

export function summitraidModal(game) {
  const { modal, c, ripple, summitAct, setModal } = game;
  return (modal === "summitraid" && c.summit && (() => {
    const s2 = c.summit;
    const heat = summitHeat(s2);
    const heatWord = ["They do not know you are here.", "The room knows. Doors are being held.", "Every seat is on its feet and the guard has closed the hall.", "Open war inside the building. There is no quiet way out of this now."][heat];
    const heatCol = [T.good, T.gold, T.bad, T.blood][heat];
    const crewLive = (s2.crew || []).filter((x) => x.alive);
    const Tile = ({ t, i, kind }) => {
      const v = VILLAGES.find((x) => x.id === t.vid);
      const col = t.dead ? T.dim : kind === "kage" ? T.blood : T.soft;
      return (
        <button key={kind + i} disabled={t.dead || c.actions < 1}
          onClick={(e) => { if (!t.dead) { ripple(e); summitAct("strike", { kind, i }); } }}
          style={{ position: "relative", overflow: "hidden", textAlign: "left", cursor: t.dead ? "default" : "pointer",
            background: t.dead ? "rgba(255,255,255,.02)" : "linear-gradient(158deg," + T.s2 + " 0%," + T.s0 + " 34%, rgba(0,0,0,.34) 100%)",
            border: "1px solid " + (t.dead ? "rgba(255,255,255,.05)" : (kind === "kage" ? T.blood + "55" : T.line)),
            borderRadius: 12, padding: "10px 11px", opacity: t.dead ? .45 : 1 }}
          className="sl-ab">
          <div className="flex items-baseline justify-between gap-2">
            <span style={{ fontFamily: SERIF, fontSize: 13.5, color: t.dead ? T.dim : T.text, textDecoration: t.dead ? "line-through" : "none" }} className="font-bold">{t.name}</span>
            <span style={{ color: col, fontSize: 12, letterSpacing: ".14em", fontWeight: 800 }}>{t.dead ? "DOWN" : kind === "kage" ? "SEAT" : "GUARD"}</span>
          </div>
          <div style={{ color: T.dim, fontSize: 12, marginTop: 2 }}>
            {t.title}{v ? " \u00b7 " + v.name : ""}
          </div>
          {!t.dead && (
            <div className="flex items-center gap-1.5" style={{ marginTop: 6 }}>
              <span style={{ flex: 1, height: 3, background: "rgba(0,0,0,.5)", borderRadius: 99 }}>
                <span style={{ display: "block", width: cl(t.lvl) + "%", height: "100%", background: col, borderRadius: 99 }} />
              </span>
              <span style={{ color: T.dim, fontSize: 12, fontVariantNumeric: "tabular-nums" }}>{grade(t.lvl)}</span>
            </div>
          )}
        </button>
      );
    };
    return (
      <Modal wide title="THE KAGE SUMMIT" accent={T.blood} onClose={() => setModal(null)}>
        <div style={{ ...glass(T.blood) }} className="p-3.5 mb-3">
          <div style={{ fontFamily: SERIF, fontSize: 19, lineHeight: 1.1 }} className="font-bold">{cap(s2.site)}</div>
          <div style={{ color: T.dim, fontSize: 12, marginTop: 3 }}>Convened over {s2.agenda}.</div>
          <div style={{ color: heatCol, fontSize: 12, marginTop: 8, fontWeight: 700 }}>{heatWord}</div>
          <div className="flex gap-1.5 mt-2">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} style={{ flex: 1, height: 4, borderRadius: 99,
                background: i <= heat ? [T.good, T.gold, T.bad, T.blood][heat] : "rgba(255,255,255,.08)" }} />
            ))}
          </div>
          <div className="flex flex-wrap gap-3 mt-3" style={{ fontSize: 12, letterSpacing: ".14em", color: T.dim }}>
            <span>SEATS <b style={{ color: T.text, letterSpacing: 0, fontSize: 12 }}>{summitLive(s2).length}/{s2.kages.length}</b></span>
            <span>GUARD <b style={{ color: T.text, letterSpacing: 0, fontSize: 12 }}>{summitGuards(s2).length}/{s2.guards.length}</b></span>
            <span>DOWN <b style={{ color: T.blood, letterSpacing: 0, fontSize: 12 }}>{s2.kills.length}</b></span>
            <span>WITH YOU <b style={{ color: T.gold, letterSpacing: 0, fontSize: 12 }}>{crewLive.length}</b></span>
          </div>
        </div>

        {!s2.started && (
          <>
            <div style={{ color: T.dim, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mb-2">BATTLE PLAN</div>
            <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">
              Alone is quieter and nobody else takes a cut of the blame. Others cost money, buy you a corridor when it turns, and some of them do not come out.
            </div>
            <Row label={crewLive.length ? "Bring another" : "Put word out for others"}
              sub={"Missing-nin who owe somebody or want the entry. " + money(120000 + (s2.crew || []).length * 80000) + ", and they can still say no."}
              right={(s2.crew || []).length + "/3"} onClick={() => summitAct("recruit")}
              disabled={(s2.crew || []).length >= 3 || c.ryo < 120000 + (s2.crew || []).length * 80000} tone={T.gold} />
            {crewLive.length ? (
              <div style={{ color: T.soft, fontSize: 12, marginBottom: 10 }}>
                With you: {joinList(crewLive.map((x) => x.name))}.
              </div>
            ) : null}
          </>
        )}

        <div style={{ color: T.blood, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mb-2 mt-3">THE TABLE</div>
        <div className="grid gap-2 mb-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))" }}>
          {s2.kages.map((t, i) => <Tile key={"k" + i} t={t} i={i} kind="kage" />)}
        </div>
        <div style={{ color: T.dim, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mb-2">THE GUARD</div>
        <div className="grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))" }}>
          {s2.guards.map((t, i) => <Tile key={"g" + i} t={t} i={i} kind="guard" />)}
        </div>
        <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mt-3">
          Killing the guard first is slower and leaves fewer blades between you and the table. Going straight for a seat wakes the room.
          {c.actions < 1 ? " You have no actions left this year." : ""}
        </div>
        <button onClick={() => summitAct("leave")}
          style={{ background: T.panel2, border: "1px solid " + T.line, color: T.text, borderRadius: 10 }}
          className="w-full mt-4 py-2.5 font-bold text-xs tracking-widest">
          {s2.kills.length ? "GO OUT THE WAY YOU CAME IN" : "WALK AWAY FROM IT"}
        </button>
      </Modal>
    );
  })());
}

export function vaultModal(game) {
  const { modal, c, setModal, setRuleSec, vaultAct, setAmnestyFor, amnestyFor } = game;
  return (modal === "vault" && (() => {
    const V = c.vault || vaultInit(c);
    const held = V.inmates.map((x, i) => ({ ...x, i })).filter((x) => x.status === "held");
    const auth = (c.iron && c.iron.seated) || (c.bench && c.bench.seat === "high");
    const Label = ({ children, col }) => <div style={{ color: col || T.dim, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mb-2 mt-4">{children}</div>;
    return (
      <Modal wide title="THE IRON VAULT" accent={IRON} onClose={() => setModal(null)}>
        <div style={{ ...glass(IRON) }} className="p-3.5 mb-1">
          <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="font-bold">UNDER TETSU {"·"} THREE RINGS DEEP</div>
          <div style={{ fontFamily: SERIF, fontSize: 19 }} className="font-bold mt-1">{V.warden.name}</div>
          <div style={{ color: IRON, fontSize: 12, letterSpacing: ".1em" }}>{V.warden.title.toUpperCase()} {"·"} KAGE-LEVEL {"·"} {grade(V.warden.lvl)}</div>
          <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5, marginTop: 6 }}>{V.warden.about}</div>
          <div className="flex flex-wrap gap-3 mt-3" style={{ fontSize: 12, letterSpacing: ".14em", color: T.dim }}>
            <span>HELD <b style={{ color: T.text, letterSpacing: 0, fontSize: 12 }}>{held.length}</b></span>
            <span>ATTEMPTS <b style={{ color: T.text, letterSpacing: 0, fontSize: 12 }}>{V.attempts || 0}</b></span>
            <span>ESCAPES <b style={{ color: V.escapes ? T.blood : T.good, letterSpacing: 0, fontSize: 12 }}>{V.escapes || 0}</b></span>
            <span>EMERGENCIES CALLED <b style={{ color: T.text, letterSpacing: 0, fontSize: 12 }}>{V.incidents || 0}</b></span>
          </div>
          <div className="flex gap-2 mt-3 flex-wrap">
            <button onClick={() => { setRuleSec(null); setModal("rulebook"); }} style={{ background: T.panel2, border: "1px solid " + IRON + "66", color: IRON, borderRadius: 8 }} className="px-3 py-1.5 text-xs font-bold">Read the Standing Orders</button>
            <button onClick={() => vaultAct("spar")} disabled={c.actions < 1} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.soft, borderRadius: 8 }} className="px-3 py-1.5 text-xs font-bold">Spar with the Warden</button>
          </div>
        </div>
        {V.alert && V.inmates[V.alert.i] && (() => {
          const x = V.inmates[V.alert.i]; const dg = vDesig(vaultDesig(c, x));
          return (
            <div style={{ background: "rgba(60,0,0,.45)", border: "1px solid " + T.blood, borderLeft: "4px solid " + T.blood, borderRadius: 12 }} className="p-3 mt-3">
              <div style={{ color: T.blood, letterSpacing: ".24em", fontSize: 12 }} className="font-bold mb-1">IRON VAULT ALERT {"·"} CELL {V.alert.cell} HAS BEEN BREACHED</div>
              <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 13 }} className="mb-2">{x.name}, <span style={{ color: dg.col }}>{dg.n}</span>, power {grade(x.pw)}, is out of their cell. CODE {V.alert.code} is running: {(vaultCode(V.alert.code) || { n: "" }).n.toLowerCase()}. The Warden is holding the corridor and waiting for your word.</div>
              {auth || (c.iron && c.iron.seated) ? VAULT_ALERT_OPTS.map((o) => (
                <Row key={o.id} label={o.n} sub={o.d} right="Order" onClick={() => vaultAct("alert", o.id)} disabled={o.id === "fight" && c.actions < 1} tone={o.id === "sacrifice" || o.id === "fight" ? T.blood : null} />
              )) : <div style={{ color: T.dim, fontSize: 12 }}>Only the Arbiter can give the word. The Warden will follow the Standing Orders until somebody does.</div>}
            </div>
          );
        })()}
        <div className="flex flex-wrap gap-1.5 mt-3">
          {VAULT_DESIG.map((d) => {
            const n = held.filter((x) => vaultDesig(c, x) === d.id).length;
            return <span key={d.id} title={d.d} style={{ border: "1px solid " + d.col + "88", color: d.col, borderRadius: 99, fontSize: 12, letterSpacing: ".06em" }} className="px-2 py-0.5 font-bold">{d.n} {"·"} {n}</span>;
          })}
        </div>
        {[2, 1, 0].map((ri) => {
          const here = held.filter((x) => x.ring === ri);
          return (
            <div key={ri}>
              <Label col={ri === 2 ? T.blood : IRON}>{VAULT_RINGS[ri].n.toUpperCase()} {"·"} {here.length}</Label>
              <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">{VAULT_RINGS[ri].d}</div>
              {here.length === 0 && <div style={{ color: T.dim, fontSize: 12 }} className="mb-2">Empty.</div>}
              {here.map((x) => {
                const PR = x.protocol ? AKATSUKI_PROTOCOLS[x.protocol] : null;
                return (
                  <div key={x.i} style={{ background: T.panel2, border: "1px solid " + (PR ? T.blood + "55" : T.line), borderRadius: 10 }} className="p-3 mb-2">
                    <div className="flex justify-between items-baseline gap-2">
                      <span style={{ fontFamily: SERIF, fontSize: 14.5 }} className="font-bold">{x.name}</span>
                      <span style={{ color: IRON, fontSize: 12, whiteSpace: "nowrap" }}>POWER {grade(x.pw)}</span>
                    </div>
                    <div style={{ color: T.dim, fontSize: 12, marginTop: 2 }}>
                      <span style={{ color: vDesig(vaultDesig(c, x)).col, fontWeight: 800, letterSpacing: ".08em" }}>{vDesig(vaultDesig(c, x)).n.toUpperCase()}</span> {"·"} {x.rank}{x.from ? " · " + vName2(x.from) : " · no village"}{x.age ? " · age " + x.age : ""} {"·"} held since {x.since}
                    </div>
                    <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12, marginTop: 4 }}>For {x.crime}.</div>
                    {PR && (
                      <div style={{ color: T.blood, fontSize: 12, marginTop: 5 }}>
                        Protocol {PR.n} {"·"} code {PR.code} {"·"} <span style={{ color: T.soft }}>{PR.never}</span>
                      </div>
                    )}
                    <div className="flex gap-3 mt-2 flex-wrap" style={{ fontSize: 12 }}>
                      <button onClick={() => vaultAct("interrogate", x.i)} disabled={c.actions < 1 || x.asked === c.year} style={{ color: x.asked === c.year ? T.dim : IRON }}>{x.asked === c.year ? "questioned this year" : "interrogate"}</button>
                      {PR && <button onClick={() => { setRuleSec(x.protocol); setModal("rulebook"); }} style={{ color: T.dim }}>read the protocol</button>}
                      {auth && <button onClick={() => vaultAct("execute", x.i)} disabled={c.actions < 1} style={{ color: x.protocol === "hidan" ? T.dim : T.blood }}>{x.protocol === "hidan" ? "cannot be executed" : "sign the order (Section VII)"}</button>}
                      {c.iron && c.iron.seated && <button onClick={() => setAmnestyFor(amnestyFor && amnestyFor.src === "vault" && amnestyFor.i === x.i ? null : { src: "vault", i: x.i })} style={{ color: T.gold }}>amnesty</button>}
                    </div>
                    {amnestyFor && amnestyFor.src === "vault" && amnestyFor.i === x.i && (
                      <div className="mt-2">
                        <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".16em" }} className="font-bold mb-1">RELEASE THEM, FOR</div>
                        <div className="flex flex-wrap gap-1.5">
                          {AMNESTY_REASONS.map((r) => <button key={r} onClick={() => vaultAct("amnesty", { i: x.i, reason: r })} disabled={c.actions < 1} style={{ background: T.panel2, border: "1px solid " + T.gold + "66", color: T.gold, borderRadius: 99 }} className="px-2.5 py-1 text-xs">{r}</button>)}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
        {(V.log || []).length > 0 && (
          <>
            <Label>THE DUTY LOG</Label>
            <div style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: 10 }} className="p-3">
              {(V.log || []).slice(-14).reverse().map((l, i) => (
                <div key={i} style={{ fontSize: 12, marginBottom: 6 }}>
                  <span style={{ color: l.code === "ADMISSION" || l.code === "INTERROGATION" ? IRON : T.blood, fontSize: 12, letterSpacing: ".14em", fontWeight: 800 }}>{l.y} {"·"} {l.code}</span>
                  <div style={{ color: T.soft, fontFamily: SERIF }}>{l.txt}</div>
                </div>
              ))}
            </div>
          </>
        )}
      </Modal>
    );
  })());
}

export function rulebookModal(game) {
  const { modal, ruleSec, setModal, setRuleSec, c } = game;
  return (modal === "rulebook" && (() => {
    const H = ({ children }) => <div style={{ color: IRON, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mt-5 mb-2">{children}</div>;
    const Pp = ({ children }) => <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 13, lineHeight: 1.55 }} className="mb-2">{children}</div>;
    const ids = Object.keys(AKATSUKI_PROTOCOLS);
    const shown = ruleSec ? ids.filter((k) => k === ruleSec) : ids;
    return (
      <Modal wide title="STANDING ORDERS OF THE IRON VAULT" accent={IRON} onClose={() => setModal("vault")}>
        <div style={{ fontFamily: SERIF, fontSize: 18 }} className="font-bold">The Standing Orders of the Iron Vault</div>
        <div style={{ color: T.dim, fontSize: 12 }} className="mb-2">Issued under the seal of the Land of Iron. Read aloud to every guard on their first day and every year after. Kept on slate, because some inmates are paper.</div>
        {ruleSec && <button onClick={() => setRuleSec(null)} style={{ color: IRON, fontSize: 12 }} className="mb-2">{"←"} the whole book</button>}
        {!ruleSec && (
          <>
            <H>I. WHAT THE VAULT IS</H>
            <Pp>The one prison the five great nations agree to send their worst to, because none of them runs it. It answers to the Land of Iron and to the Arbiter of the Iron Scales, and to nobody else. {c.vault && c.vault.escapes ? "It went thirty years without losing a prisoner, and these orders were the reason. It has lost " + (c.vault.escapes === 1 ? "one" : c.vault.escapes) + " since, and the orders have been read again, slowly." : "It has not lost a prisoner in thirty years, and these orders are the reason."}</Pp>
            <H>II. THE THREE RINGS</H>
            {VAULT_RINGS.map((r, i) => <Pp key={i}><b>{r.n}.</b> {r.d}</Pp>)}
            <H>III. THE SIX DESIGNATIONS</H>
            <Pp>Every inmate is given a designation at the gate. It is a word, not a number, because it has to be shouted down a stair and understood by somebody half asleep.</Pp>
            {VAULT_DESIG.map((d) => <Pp key={d.id}><b style={{ color: d.col }}>{d.n}.</b> {d.d}</Pp>)}
            <H>IV. ADMISSION</H>
            <Pp>1. Every inmate is stripped, searched twice by two different guards, and searched a third time by the Warden if they are going to the Deep.</Pp>
            <Pp>2. Chakra suppression seals are cut at the gate, before the inmate has taken a step inside.</Pp>
            <Pp>3. A Yamanaka examines every inmate for anybody else inside them. Nobody enters the Vault carrying a passenger.</Pp>
            <Pp>4. Anybody going to the Deep has a protocol written for exactly what they are, and it is in force from the first minute, not the first night.</Pp>
          </>
        )}
        <H>{ruleSec ? "CONTAINMENT PROTOCOL" : "V. THE AKATSUKI, BY NAME"}</H>
        {!ruleSec && <Pp>A cell that holds Kisame does not hold Obito, and a guard who is safe with Deidara is dead with Itachi. Every member of the organisation has their own protocol, and every protocol has one rule that, if it is broken, is the whole of the failure.</Pp>}
        {shown.map((k) => {
          const PR = AKATSUKI_PROTOCOLS[k];
          return (
            <div key={k} style={{ background: T.panel2, border: "1px solid " + T.line, borderLeft: "3px solid " + T.blood, borderRadius: 10 }} className="p-3 mb-3">
              <div className="flex justify-between items-baseline gap-2">
                <span style={{ fontFamily: SERIF, fontSize: 15 }} className="font-bold">{PR.n}</span>
                <span style={{ color: T.blood, fontSize: 12, letterSpacing: ".14em", fontWeight: 800 }}>CODE {PR.code}</span>
              </div>
              <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12, marginTop: 3, fontStyle: "italic" }}>{PR.threat}</div>
              <ol style={{ margin: "8px 0 6px 18px", listStyle: "decimal" }}>
                {PR.measures.map((m, i) => <li key={i} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5, marginBottom: 3 }}>{m}</li>)}
              </ol>
              <div style={{ color: T.blood, fontSize: 12, marginTop: 4 }}><b>The one rule:</b> <span style={{ color: T.text }}>{PR.never}</span></div>
              <div style={{ color: T.dim, fontSize: 12, marginTop: 4 }}><b>If it comes to Section VII:</b> {PR.exec}</div>
            </div>
          );
        })}
        {!ruleSec && (
          <>
            <H>VI. EMERGENCY PROCEDURES</H>
            <Pp>Every emergency in the Vault has a word. The word is shouted once, and after that nobody improvises: they do what is written under it, in order, and they do not stop to ask why.</Pp>
            {VAULT_CODES.map((cd) => (
              <div key={cd.code} style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: 10 }} className="p-3 mb-2">
                <div className="flex justify-between items-baseline gap-2">
                  <span style={{ color: cd.code === "FINAL SEAL" ? T.blood : IRON, fontSize: 12, letterSpacing: ".16em", fontWeight: 800 }}>CODE {cd.code}</span>
                  <span style={{ color: T.dim, fontSize: 12 }}>{cd.n}</span>
                </div>
                <div style={{ color: T.dim, fontSize: 12, marginTop: 4 }}><b>Called when:</b> {cd.trigger}</div>
                <ol style={{ margin: "6px 0 4px 18px", listStyle: "decimal" }}>
                  {cd.acts.map((a, i) => <li key={i} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5, marginBottom: 2 }}>{a}</li>)}
                </ol>
                <div style={{ color: T.soft, fontSize: 12 }}><b style={{ color: T.dim }}>What will be done:</b> {cd.done}</div>
              </div>
            ))}
            <H>VII. THE WARDEN'S AUTHORITY</H>
            <Pp>The Warden commands every guard, sealer and samurai inside the Vault, answers to the Arbiter of the Iron Scales, and holds the one power nobody else in the building has: under Code FINAL SEAL, and only there, he may end an inmate without a hearing when nothing written can hold them. He must report it in writing within the hour. He has done it twice in thirty years.</Pp>
            <H>VIII. EXECUTION</H>
            <Pp>An execution in the Vault is ordered only by the Arbiter of the Iron Scales or a village's high bench, in writing. It is carried out in the Deep, before the Warden and two witnesses, and whoever signed the order is required to watch it done. The body is burned by hunter-nin within the hour so that nothing of it can be read, bought or reanimated. Where an inmate's protocol says how it must be done, it is done that way and no other. Where it says it cannot be done, it is not.</Pp>
            <H>IX. VISITS AND INTERROGATION</H>
            <Pp>Nobody visits the Deep alone. Interrogation below the middle ring is in writing, through a slot, with the Warden or his second present, once a year per inmate and no more. Anybody leaving the Deep after an interrogation is examined by a Yamanaka before they are allowed to go back up the stair.</Pp>
          </>
        )}
      </Modal>
    );
  })());
}

export function indictModal(game) {
  const { modal, indict, c, setModal, setIndict, INDICT_CHARGES, indictAct } = game;
  return (modal === "indict" && (() => {
    const sc = indict.scope;
    const vids = sc === "world" ? ironNations(c) : [c.village];
    const roster = indictRoster(c, indict.vid);
    const booked = (c.booked || []).map((x) => x.name);
    const rankOrder = ["Kage", "Jonin Commander", "Jonin", "Special Jonin", "Chunin", "Genin"];
    const groups = {};
    roster.forEach((pp) => { const g = pp.kage ? "Kage" : pp.rank; (groups[g] = groups[g] || []).push(pp); });
    const sel = indict.sel;
    return (
      <Modal wide title="THE INDICTMENT ROLL" accent={T.blood} onClose={() => setModal(null)}>
        <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm mb-3">
          {sc === "world"
            ? "Every shinobi of the five great nations, by village, rank, age and power, the five Kage included. What you enter here goes into every Bingo Book on the continent with the Iron Scales' seal on the page."
            : "Every shinobi on your own village's roll, by rank, age and power. What you enter here goes into the Bingo Book under your court's name."}
        </div>
        {vids.length > 1 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {vids.map((v) => (
              <button key={v} onClick={() => setIndict((d) => ({ ...d, vid: v, sel: null }))}
                style={{ background: indict.vid === v ? T.blood : T.panel2, color: indict.vid === v ? "#fff" : T.soft, border: "1px solid " + (indict.vid === v ? T.blood : T.line), borderRadius: 99 }}
                className="px-3 py-1.5 text-xs font-semibold">{vName2(v)}</button>
            ))}
          </div>
        )}
        {sel && (
          <div style={{ background: "rgba(0,0,0,.35)", border: "1px solid " + T.blood + "77", borderLeft: "3px solid " + T.blood, borderRadius: 12 }} className="p-3 mb-3">
            <div style={{ color: T.blood, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mb-1">THE INDICTMENT</div>
            <div style={{ fontFamily: SERIF, fontSize: 16 }} className="font-bold">{sel.name}</div>
            <div style={{ color: T.dim, fontSize: 12 }}>{sel.rank} {"·"} {vName2(sel.from)}{sel.age ? " · age " + sel.age : ""} {"·"} power {grade(sel.pw)}</div>
            <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".16em" }} className="font-bold mt-3 mb-1">THE CHARGE</div>
            <div className="flex flex-wrap gap-1.5">
              {INDICT_CHARGES.map((ch, i) => (i === 6 && !sel.kage) ? null : (
                <button key={i} onClick={() => setIndict((d) => ({ ...d, charge: i }))}
                  style={{ background: indict.charge === i ? T.gold : T.panel2, color: indict.charge === i ? "#0b0d11" : T.soft, border: "1px solid " + T.line, borderRadius: 99 }}
                  className="px-2.5 py-1 text-xs font-semibold">{ch}</button>
              ))}
            </div>
            <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".16em" }} className="font-bold mt-3 mb-1">THE PAGE</div>
            <div className="flex gap-1.5">
              {["S", "A", "B", "C"].map((t) => (
                <button key={t} onClick={() => setIndict((d) => ({ ...d, tier: t }))}
                  style={{ background: indict.tier === t ? T.blood : T.panel2, color: indict.tier === t ? "#fff" : T.soft, border: "1px solid " + T.line, borderRadius: 8, minWidth: 44 }}
                  className="px-3 py-1.5 text-xs font-bold">{t}-rank</button>
              ))}
            </div>
            <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".16em" }} className="font-bold mt-3 mb-1">THE WARRANT</div>
            <div className="flex flex-wrap gap-1.5">
              {WARRANTS.map((w) => (
                <button key={w.id} title={w.d} onClick={() => setIndict((d) => ({ ...d, warrant: w.id }))}
                  style={{ background: (indict.warrant || "capture") === w.id ? IRON : T.panel2, color: (indict.warrant || "capture") === w.id ? "#0b0d11" : T.soft, border: "1px solid " + T.line, borderRadius: 99 }}
                  className="px-2.5 py-1 text-xs font-semibold">{w.n}</button>
              ))}
            </div>
            <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12, marginTop: 4 }}>{(WARRANTS.find((w) => w.id === (indict.warrant || "capture")) || WARRANTS[0]).d}</div>
            {sel.kage && <div style={{ color: T.blood, fontFamily: SERIF, fontSize: 12, marginTop: 8 }}>This is a sitting Kage. {sc === "world" ? "Their nation will take it as the Scales taking a side, and may leave the hall over it." : "Your own village will take it as exactly what it is."}</div>}
            <div className="flex gap-2 mt-3">
              <button onClick={() => indictAct()} disabled={c.actions < 1} style={{ background: T.blood, color: "#fff", borderRadius: 8 }} className="px-4 py-2 text-xs font-bold">Enter them in the Bingo Book</button>
              <button onClick={() => setIndict((d) => ({ ...d, sel: null }))} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.soft, borderRadius: 8 }} className="px-3 py-2 text-xs">Not this one</button>
            </div>
          </div>
        )}
        {rankOrder.filter((r) => groups[r] && groups[r].length).map((r) => (
          <div key={r}>
            <div style={{ color: r === "Kage" ? T.blood : T.dim, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mb-2 mt-3">{r.toUpperCase()} {"·"} {vName2(indict.vid).toUpperCase()}</div>
            {groups[r].map((pp, i) => {
              const inBook = booked.includes(pp.name);
              return (
                <Row key={r + i} label={pp.name + (pp.kage ? " · " + pp.rank : "")}
                  sub={vName2(pp.from) + " · " + (pp.kage ? pp.rank : pp.rank) + (pp.age ? " · age " + pp.age : "") + " · power " + grade(pp.pw)}
                  right={inBook ? "In the book" : "Indict"} onClick={() => setIndict((d) => ({ ...d, sel: pp, charge: pp.kage ? 6 : 0, tier: pp.pw >= 88 ? "S" : pp.pw >= 74 ? "A" : pp.pw >= 55 ? "B" : "C" }))}
                  disabled={inBook} tone={pp.kage ? T.blood : null} />
              );
            })}
          </div>
        ))}
      </Modal>
    );
  })());
}

export function ironModal(game) {
  const { modal, c, ironCase, ironTab, setIronCase, setIronStance, setModal, ironAct, ironStance, openVault,
    openIndict, ironProv } = game;
  return (modal === "iron" && (() => {
    const I = c.iron || ironInit(c);
    const worthy = ironWorthy(c);
    const ns = ironNations(c);
    const closed = !I.seated && I.ended && c.year - I.ended < 15;
    const cs = I.seated && ironCase != null ? (I.docket || []).find((x) => x.no === ironCase && !x.done) : null;
    const K = cs ? ironKind(cs.kind) : null;
    const pct = I.heard ? Math.round(((I.right || 0) / I.heard) * 100) : null;
    const precs = I.precedents || [];
    const trustAvg = ironTrustAvg(c);
    const tab = ironTab || "hall";
    const Label = ({ children, col }) => <div style={{ color: col || T.dim, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mb-2 mt-4">{children}</div>;
    const Card = ({ col, children }) => <div style={{ background: "rgba(0,0,0,.35)", border: "1px solid " + (col || IRON) + "66", borderLeft: "3px solid " + (col || IRON), borderRadius: 12 }} className="p-3 mt-3">{children}</div>;
    const Kicker = ({ col, children }) => <div style={{ color: col || IRON, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mb-1">{children}</div>;
    const Prose = ({ children, it }) => <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5, lineHeight: 1.5, fontStyle: it ? "italic" : "normal" }} className="mb-2">{children}</div>;
    const meterCol = (v) => (v >= 62 ? T.good : v >= 38 ? IRON : T.blood);
    const Meter = ({ icon, n, v, sub }) => (
      <div style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: 10 }} className="p-2.5">
        <div className="flex justify-between items-baseline gap-2">
          <span style={{ fontSize: 12, letterSpacing: ".12em", color: T.dim }} className="font-bold">{icon} {n}</span>
          <span style={{ color: meterCol(v), fontSize: 12.5 }} className="font-bold">{cl(Math.round(v))}</span>
        </div>
        <div style={{ height: 4, background: "rgba(0,0,0,.5)", borderRadius: 99, marginTop: 6 }}>
          <div style={{ width: cl(v) + "%", height: "100%", background: meterCol(v), borderRadius: 99, transition: "width .6s" }} />
        </div>
        <div style={{ color: T.dim, fontSize: 12, marginTop: 4, fontFamily: SERIF, lineHeight: 1.35 }}>{sub}</div>
      </div>
    );
    const RecordView = ({ R, who, from, to }) => (
      <div style={{ ...glass(IRON) }} className="p-3.5 mt-2">
        <div style={{ color: IRON, letterSpacing: ".24em", fontSize: 12 }} className="font-bold">THE RECORD OF ARBITER</div>
        <div style={{ fontFamily: SERIF, fontSize: 19 }} className="font-bold">{who}</div>
        <div style={{ color: T.dim, fontSize: 12 }}>{from} AH {"–"} {to ? to + " AH" : "still seated"}</div>
        <div className="grid gap-x-4 gap-y-1 mt-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))" }}>
          {R.rows.map(([k2, v]) => (
            <div key={k2} className="flex justify-between gap-2" style={{ fontSize: 12, borderBottom: "1px dotted " + T.line, padding: "2px 0" }}>
              <span style={{ color: T.dim }}>{k2}</span><b style={{ color: T.text }}>{v}</b>
            </div>
          ))}
        </div>
        {R.landmarks && R.landmarks.length > 0 && <div style={{ color: T.dim, fontSize: 12, marginTop: 10 }}>Landmark rulings: <span style={{ color: T.soft, fontFamily: SERIF }}>{R.landmarks.join(" · ")}</span></div>}
        <Kicker col={T.dim}><span style={{ display: "block", marginTop: 12 }}>WHAT THE HISTORIANS WRITE</span></Kicker>
        {R.lines.map((l, i) => <Prose key={i} it>{l}</Prose>)}
      </div>
    );
    /* the beam: -100 is the left pan all the way down, +100 the right */
    const Beam = ({ v, left, right }) => {
      const ang = (v / 100) * 16;
      const r = (ang * Math.PI) / 180;
      const cx = 160, cy = 46, Lh = 118;
      const lx = cx - Lh * Math.cos(r), ly = cy - Lh * Math.sin(r);
      const rx = cx + Lh * Math.cos(r), ry = cy + Lh * Math.sin(r);
      const pan = (x, y, lab, heavy) => (
        <g>
          <line x1={x} y1={y} x2={x - 22} y2={y + 40} stroke={IRON} strokeOpacity=".55" strokeWidth="1" />
          <line x1={x} y1={y} x2={x + 22} y2={y + 40} stroke={IRON} strokeOpacity=".55" strokeWidth="1" />
          <path d={"M " + (x - 30) + " " + (y + 40) + " Q " + x + " " + (y + 58) + " " + (x + 30) + " " + (y + 40) + " Z"} fill={heavy ? IRON : "rgba(159,180,199,.18)"} fillOpacity={heavy ? .55 : 1} stroke={IRON} strokeWidth="1.2" />
          <text x={x} y={y + 74} textAnchor="middle" fill={heavy ? T.text : T.dim} fontSize="10.5" fontFamily="serif">{lab.length > 24 ? lab.slice(0, 23) + "…" : lab}</text>
        </g>
      );
      return (
        <svg viewBox="0 0 320 172" style={{ width: "100%", maxWidth: 420, display: "block", margin: "0 auto" }} aria-label="The balance">
          <path d={"M " + cx + " " + (cy + 4) + " L " + (cx - 16) + " 150 L " + (cx + 16) + " 150 Z"} fill="rgba(159,180,199,.14)" stroke={IRON} strokeOpacity=".5" />
          <line x1={lx} y1={ly} x2={rx} y2={ry} stroke={IRON} strokeWidth="3" strokeLinecap="round" style={{ transition: "all .6s cubic-bezier(.2,.8,.2,1)" }} />
          <circle cx={cx} cy={cy} r="5" fill={IRON} />
          {pan(lx, ly, left, v < -8)}
          {pan(rx, ry, right, v > 8)}
        </svg>
      );
    };
    /* the five nations and the lines drawn between them at Tetsu */
    const Web = () => {
      const pts = {}; const R0 = 74, cx = 160, cy = 104;
      ns.forEach((v, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / Math.max(ns.length, 1); pts[v] = [cx + R0 * Math.cos(a), cy + R0 * Math.sin(a)]; });
      const wars = ((c.world && c.world.wars) || []).filter((w) => w.years > 0 && pts[w.a] && pts[w.b]);
      return (
        <svg viewBox="0 0 320 206" style={{ width: "100%", maxWidth: 380, display: "block", margin: "0 auto" }} aria-label="The treaty web">
          {(I.treaties || []).filter((t) => pts[t.a] && pts[t.b]).map((t, i) => (
            <line key={"t" + i} x1={pts[t.a][0]} y1={pts[t.a][1]} x2={pts[t.b][0]} y2={pts[t.b][1]} stroke={t.broken ? T.dim : IRON} strokeWidth={t.broken ? 1 : 2.5} strokeDasharray={t.broken ? "4 4" : "none"} strokeOpacity={t.broken ? .5 : .9} />
          ))}
          {wars.map((w, i) => (
            <line key={"w" + i} x1={pts[w.a][0]} y1={pts[w.a][1]} x2={pts[w.b][0]} y2={pts[w.b][1]} stroke={T.blood} strokeWidth="1.6" strokeDasharray="2 3" />
          ))}
          {ns.map((v) => (
            <g key={v}>
              <circle cx={pts[v][0]} cy={pts[v][1]} r="7" fill={T.panel2} stroke={(I.walked || []).includes(v) ? T.blood : IRON} strokeWidth="1.5" />
              <text x={pts[v][0]} y={pts[v][1] + (pts[v][1] < cy ? -13 : 21)} textAnchor="middle" fill={T.soft} fontSize="10.5" fontFamily="serif">{vName2(v).replace("gakure", "")}</text>
            </g>
          ))}
        </svg>
      );
    };
    return (
      <Modal wide title={I.seated ? "THE IRON SCALES" : "THE HALL UNDER TETSU"} accent={IRON} onClose={() => { setIronCase(null); setIronStance(null); setModal(null); }}>
        {/* ---------------- the door ---------------- */}
        {!I.seated && (
          <div style={{ ...glass(IRON) }} className="p-4 mb-2">
            <div style={{ color: IRON, letterSpacing: ".3em", fontSize: 12 }} className="font-bold mb-2">THE LAND OF IRON</div>
            <div style={{ fontFamily: SERIF, fontSize: 18, lineHeight: 1.25 }} className="font-bold mb-2">
              {closed ? "The doors are shut." : "You found the door."}
            </div>
            <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 13, lineHeight: 1.55 }}>
              {closed
                ? "The hall under Tetsu was closed in " + I.ended + ", and Mifune is not receiving anybody about it. Come back when the five have forgotten why it closed."
                : !worthy.ok
                ? worthy.why
                : "Snow on the steps, and a hall cut into the mountain with five empty chairs in a half circle and a sixth, facing them, that belongs to nobody. Mifune is sitting on the step with his sword across his knees. “Most people who find this door are looking for something to steal,” he says. “The five cannot agree on a single thing except that they would all stand in this room. They need somebody in that sixth chair who belongs to none of them. It pays badly and they will all hate you by turns.”"}
            </div>
            {c.ironToken && !closed && worthy.ok && (
              <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12, marginTop: 8, fontStyle: "italic" }}>The iron token you were given in {c.ironToken} is warm in your hand. It fits a slot in the arm of the sixth chair exactly.</div>
            )}
            {!closed && worthy.ok && (
              <div className="mt-3">
                <Row label="Take the sixth chair" sub="Become the Arbiter of the Iron Scales: the one court the five great nations will all stand in, and none of them own." right="Sit" onClick={() => ironAct("accept")} disabled={c.actions < 1} tone={IRON} />
                <Row label="Leave the token on the step" sub="Walk back down the Iron road. The door will still be there." right="Leave" onClick={() => ironAct("decline")} />
              </div>
            )}
          </div>
        )}
        {!I.seated && I.record && <RecordView R={I.record} who={I.record.name} from={I.record.since} to={I.record.until} />}

        {/* ---------------- a dispute in session: the case file ---------------- */}
        {cs && K && (() => {
          const al = partyLabel(cs.a), bl = partyLabel(cs.b); const lab = (s) => (s === "a" ? al : bl);
          const k = cs.known || {};
          const p0 = cs.prec != null && cs.precSeen ? precs.find((x) => x.id === cs.prec) : null;
          const p0live = p0 && !p0.overturned ? p0 : null;
          const conflicts = ironConflicts(c, cs);
          const clerk = staffOf(c, "clerk");
          const F = ironFindings(c, cs);
          const opts = ironRulings(K, al, bl);
          const departs = (id) => { const pole = (K.poles || {})[id]; return !!(p0live && pole && pole !== p0live.pole); };
          const invs = cs.heard.filter((h) => h === "samurai").length + (cs.secret && cs.secret.done ? 1 : 0);
          const evid = cs.exhibits + cs.notes.filter((n) => n.t !== "MIFUNE" && n.t !== "THE TREATIES").length;
          const factors = [
            ["LAW", k.law ? (cs.law === "silent" ? "The treaties are silent" : "Points to " + lab(cs.law)) : null],
            ["EVIDENCE", k.evidence === "fog" ? "Nobody can know" : k.evidence ? ((cs.evSeen || cs.right) === "a" || (cs.evSeen || cs.right) === "b" ? "Supports " + lab(cs.evSeen || cs.right) : (cs.evSeen || cs.right) === "both" ? "Both accounts partly true" : "Neither account holds") + " (by report)" : null],
            ["PRECEDENT", p0 ? p0.name + (p0.overturned ? " (overturned)" : "") : cs.prec != null ? null : "Nothing in the Book"],
            ["HUMAN COST", k.human ? (cs.human === "even" ? "Falls evenly" : "Heaviest on " + lab(cs.human)) : null],
            ["POLITICS", k.pol ? lab(cs.pol.angry) + (cs.pol.hard ? " will defy a loss" : " will complain, then comply") : null],
            ["JURISDICTION", k.juris === true ? (cs.juris === "clear" ? "Clear" : cs.juris === "none" ? "None" : "Contested") : k.juris === "unclear" ? "Unclear" : null],
          ];
          const impact = (p) => !p.id ? null : vName2(p.id).replace("gakure", "") + ": " + (clerk ? "about −" + 8 + " to −" + 14 + " if it loses, +3 to +7 if it wins" : "?");
          const steps = [
            { id: "a", n: "Hear " + al, d: "Their envoy, their account, and whatever they brought to prove it." },
            { id: "b", n: "Hear " + bl, d: "The other account. There is always one at Tetsu." },
            { id: "treaty", n: "Read the treaties", d: "What the paper says, and whether this hall may hear the case at all." + (staffOf(c, "treaty") ? " Your Treaty Keeper reads it with you." : "") },
            { id: "witness", n: "Call the witnesses", d: "Not the envoys. The people who will live with whatever you decide." },
            { id: "samurai", n: staffOf(c, "investigator") ? "Send your investigator" : "Send a samurai to look", d: staffOf(c, "investigator") ? staffOf(c, "investigator").name + " goes, and it costs Tetsu nothing. The surest way to learn what actually happened." : "Mifune lends you somebody for a week. The surest way to learn what actually happened, and it costs you some of the Land of Iron's patience." },
            { id: "mifune", n: "Ask Mifune", d: "He will not tell you what to do. He will say something, and it will turn out to have been advice." },
          ];
          if (staffOf(c, "secretary")) steps.push({ id: "secretary", n: "Ask the Diplomatic Secretary", d: "Who will accept losing, and who will not." });
          return (
            <>
              <button onClick={() => ironAct("back")} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.soft, borderRadius: 8 }} className="px-3 py-1.5 text-xs font-bold mb-3">{"← the hall"}</button>
              <div style={{ ...glass(IRON) }} className="p-3.5 mb-2">
                <div className="flex justify-between items-baseline gap-2 flex-wrap">
                  <span style={{ color: IRON, letterSpacing: ".24em", fontSize: 12 }} className="font-bold">CASE #{String(cs.no).padStart(3, "0")}</span>
                  <span style={{ color: T.dim, fontSize: 12, letterSpacing: ".14em" }}>{cs.year} AH{cs.reopened ? " · REOPENED FROM No. " + cs.reopened : ""}{cs.home ? " · YOUR OWN VILLAGE IS A PARTY" : ""}</span>
                </div>
                <div style={{ fontFamily: SERIF, fontSize: 19, lineHeight: 1.15 }} className="font-bold mt-1">{cs.title}</div>
                <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5, marginTop: 6, lineHeight: 1.5 }}>{cs.sum}</div>
                <div className="grid gap-x-4 gap-y-0.5 mt-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", fontSize: 12 }}>
                  {[["Matter", DOCTRINES[K.doctrine] ? DOCTRINES[K.doctrine].n : "—"], ["Claimant", al], ["Respondent", bl], ["Evidence", evid + " pieces"], ["Treaties", cs.treaties], ["Witnesses", cs.witnesses], ["Investigations", invs], ["Precedents", p0 ? 1 : cs.prec != null ? "?" : 0]].map(([a2, b2]) => (
                    <div key={a2} className="flex justify-between gap-2" style={{ borderBottom: "1px dotted " + T.line, padding: "2px 0" }}><span style={{ color: T.dim }}>{a2}</span><span style={{ color: T.text, textAlign: "right" }}>{b2}</span></div>
                  ))}
                </div>
                {(cs.a.id || cs.b.id) && (
                  <div style={{ color: T.dim, fontSize: 12, marginTop: 8 }}>
                    Trust impact {"·"} {[impact(cs.a), impact(cs.b)].filter(Boolean).join(" · ")}{clerk ? "": ". A Chief Clerk would tell you"}
                  </div>
                )}
              </div>

              {conflicts.length > 0 && (
                <Card col={T.gold}>
                  <Kicker col={T.gold}>THE ARBITER HAS A CONFLICT OF INTEREST</Kicker>
                  {conflicts.map((x, i) => <Prose key={i}>{x.t}</Prose>)}
                  <Row label="Recuse yourself" sub="A panel of the other nations' envoys hears it instead. It is the clean thing to do. Do it too often and people wonder whether you intend to judge anything." right="Recuse" onClick={() => ironAct("recuse")} disabled={c.actions < 1} tone={T.gold} />
                </Card>
              )}

              <div style={{ background: "rgba(0,0,0,.25)", border: "1px solid " + T.line, borderRadius: 12 }} className="p-2 mt-2 mb-2">
                <Beam v={cs.beam} left={al} right={bl} />
                <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12, textAlign: "center", marginTop: -2 }}>
                  {Math.abs(cs.beam) < 10 ? "The beam is level. Nothing heard so far has weighed more than anything else." : "The beam leans toward " + (cs.beam < 0 ? al : bl) + (Math.abs(cs.beam) > 55 ? ", heavily." : ".")}
                </div>
              </div>

              <Label>CASE SUMMARY</Label>
              <div className="grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))" }}>
                {factors.map(([n2, v]) => (
                  <div key={n2} style={{ background: T.panel2, border: "1px solid " + (v ? IRON + "55" : T.line), borderRadius: 10 }} className="p-2">
                    <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".18em" }} className="font-bold">{n2}</div>
                    <div style={{ color: v ? T.text : T.dim, fontFamily: SERIF, fontSize: 12.5, marginTop: 2, fontStyle: v ? "normal" : "italic" }}>{v || "not yet known"}</div>
                  </div>
                ))}
              </div>

              {cs.envelope && !cs.envelope.done && (
                <Card col={T.gold}>
                  <Kicker col={T.gold}>A SEALED ENVELOPE</Kicker>
                  <Prose>It was on your chair when you sat down, with {partyLabel(cs.envelope.from === "a" ? cs.a : cs.b)}'s seal on the flap. It is heavy in the way that paper money is heavy.</Prose>
                  <Row label="Open it and keep it" sub={"Nobody saw. Probably. " + money(cs.envelope.amount) + ". A stake in the case, from now on."} right="Keep" onClick={() => ironAct("envelope", "keep")} tone={T.blood} />
                  <Row label="Send it back unopened" sub="No note. They will know what it means." right="Return" onClick={() => ironAct("envelope", "return")} />
                  <Row label="Burn it in front of both envoys" sub="Say out loud who it is from, and let the whole hall watch it go." right="Burn" onClick={() => ironAct("envelope", "burn")} tone={IRON} />
                </Card>
              )}
              {cs.secret && !cs.secret.done && (
                <Card col={"#9b86c9"}>
                  <Kicker col={"#9b86c9"}>SECRET EVIDENCE {"·"} {cs.secret.n.toUpperCase()}</Kicker>
                  <Prose>{cs.secret.txt}</Prose>
                  <Row label="Reveal it publicly" sub="Everybody sees it, and can answer it. Whoever supplied it loses the source it came from." right="Reveal" onClick={() => ironAct("secret", "reveal")} />
                  <Row label="Seal it" sub="The court sees it and the parties do not. It protects the source. It also makes people wonder." right="Seal" onClick={() => ironAct("secret", "seal")} />
                  <Row label="Use it privately" sub="Read it, burn it, and let it weigh on you. Nobody will know why the beam moved. Unless it comes out." right="Use" onClick={() => ironAct("secret", "private")} tone={T.blood} />
                </Card>
              )}

              <Label>THE HEARING</Label>
              {steps.map((st) => (
                <Row key={st.id} label={st.n} sub={st.d} right={cs.heard.includes(st.id) ? "Heard" : "Hear"} onClick={() => ironAct("hear", st.id)} disabled={cs.heard.includes(st.id)} />
              ))}
              {cs.mifuneAsk === true && <Row label="Ask him what he means" sub="He did not ask what the paper permits. Ask what he did ask." right="Ask" onClick={() => ironAct("mifune2")} tone={IRON} />}
              {cs.notes.length > 0 && (
                <>
                  <Label>TESTIMONY</Label>
                  {cs.notes.map((nt, i) => (
                    <div key={i} style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: 10 }} className="p-2.5 mb-2">
                      <div className="flex justify-between items-baseline gap-2">
                        <span style={{ color: nt.t === "MIFUNE" ? IRON : T.gold, letterSpacing: ".16em", fontSize: 12 }} className="font-bold">{nt.t}</span>
                        {nt.d ? <span style={{ color: T.dim, fontSize: 12 }}>{nt.d < 0 ? "← " + Math.abs(nt.d) : nt.d + " →"}</span> : null}
                      </div>
                      <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5, marginTop: 3, fontStyle: nt.t === "MIFUNE" ? "italic" : "normal", whiteSpace: "pre-line" }}>{nt.txt}</div>
                    </div>
                  ))}
                </>
              )}

              <Label>FINDINGS</Label>
              <div style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: 10 }} className="p-3">
                <div style={{ color: T.good, fontSize: 12, letterSpacing: ".16em" }} className="font-bold">EVIDENCE SUPPORTS</div>
                {F.sup.length ? F.sup.map((x, i) => <div key={i} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }}> {x}</div>): <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12.5 }}>Nothing yet.</div>}
                <div style={{ color: T.blood, fontSize: 12, letterSpacing: ".16em", marginTop: 8 }} className="font-bold">EVIDENCE DOES NOT ESTABLISH</div>
                {F.not.length ? F.not.map((x, i) => <div key={i} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }}> {x}</div>): <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12.5 }}>Nothing left unestablished.</div>}
              </div>

              {p0live && (
                <Card>
                  <Kicker>PRECEDENT {"·"} {p0live.name.toUpperCase()} {"·"} {p0live.year}</Kicker>
                  <Prose>The Scales ruled in {p0live.title} that: <i>{"“"}{p0live.holding}{"”"}</i></Prose>
                  <div style={{ color: T.dim, fontSize: 12 }} className="mb-2">{DOCTRINES[p0live.doctrine].n}: {DOCTRINES[p0live.doctrine][p0live.pole]}.{p0live.cites ? " Followed " + p0live.cites + " time" + (p0live.cites === 1 ? "" : "s") + "." : ""} Rulings that depart from it are marked below.</div>
                  <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".16em" }} className="font-bold mb-1">IF YOU DEPART FROM IT</div>
                  <div className="flex flex-wrap gap-1.5">
                    {[["distinguish", "Distinguish it", "This case is different, and here is how."], ["overturn", "Overturn it", "It was wrong, and it stops being law today."], ["ignore", "Say nothing", "Rule, and let the envoys notice."]].map(([id, n2, d2]) => (
                      <button key={id} title={d2} onClick={() => ironAct("stance", id)}
                        style={{ background: (ironStance || "ignore") === id ? IRON : T.panel2, color: (ironStance || "ignore") === id ? "#0b0d11" : T.soft, border: "1px solid " + T.line, borderRadius: 99 }}
                        className="px-2.5 py-1 text-xs font-semibold">{n2}</button>
                    ))}
                  </div>
                </Card>
              )}

              <Label col={IRON}>THE RULING</Label>
              <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">Whichever way this goes, somebody's pan goes light. The Scales have no army; they have only whether the five keep coming back.</div>
              {opts.map((o) => (
                <Row key={o.id} label={o.n}
                  sub={(o.special ? o.d : (o.side === "a" ? cs.a : cs.b).id ? vName2((o.side === "a" ? cs.a : cs.b).id) + "'s faith in you rises; the other side's falls." : "The ruling stands on its own.") + (departs(o.id) ? " · departs from " + p0live.name : "")}
                  right="Rule" onClick={() => ironAct("rule", o.id)} disabled={c.actions < 1} tone={o.special ? IRON : null} />
              ))}
              <Row label={opts[0].n + ", and temper the remedy"} sub={"A narrower ruling. Half the anger on the losing side, half the gratitude on the winning one." + (departs("fa") ? " · departs from " + p0live.name : "")} right="Rule" onClick={() => ironAct("rule", "ta")} disabled={c.actions < 1} />
              <Row label={opts[1].n + ", and temper the remedy"} sub={"A narrower ruling. Half the anger on the losing side, half the gratitude on the winning one." + (departs("fb") ? " · departs from " + p0live.name : "")} right="Rule" onClick={() => ironAct("rule", "tb")} disabled={c.actions < 1} />
              <Row label="Dismiss it" sub="No case on the merits. Both envoys go home with nothing, which is sometimes exactly right." right="Dismiss" onClick={() => ironAct("rule", "dismiss")} disabled={c.actions < 1} />
              <Row label="Decline jurisdiction" sub="The hall has no power to hear it. Right if that is true. Timid if it is not." right="Decline" onClick={() => ironAct("rule", "nojuris")} disabled={c.actions < 1} />
              {!conflicts.length && <Row label="Recuse yourself" sub="Step aside and let a panel of the other nations hear it. You have no stake in this one, and everybody will wonder why you did it." right="Recuse" onClick={() => ironAct("recuse")} disabled={c.actions < 1} />}
            </>
          );
        })()}

        {/* ---------------- the hall ---------------- */}
        {I.seated && !cs && (
          <>
            <div style={{ ...glass(IRON) }} className="p-3.5 mb-1">
              <div style={{ fontFamily: SERIF, fontSize: 19 }} className="font-bold">Arbiter of the Iron Scales</div>
              <div style={{ color: T.dim, fontSize: 12, marginTop: 2 }}>Seated {I.since} AH in the hall under Tetsu, by Mifune of the Land of Iron.</div>
              <div className="flex flex-wrap gap-3 mt-3" style={{ fontSize: 12, letterSpacing: ".14em", color: T.dim }}>
                <span>RULINGS <b style={{ color: T.text, letterSpacing: 0, fontSize: 12 }}>{I.heard || 0}</b></span>
                <span>RIGHTLY <b style={{ color: T.text, letterSpacing: 0, fontSize: 12 }}>{pct == null ? "—" : pct + "%"}</b></span>
                <span>WARS ENDED <b style={{ color: T.text, letterSpacing: 0, fontSize: 12 }}>{I.wars || 0}</b></span>
                <span>ACCORDS <b style={{ color: T.text, letterSpacing: 0, fontSize: 12 }}>{(I.accords || []).length}</b></span>
                <span>PRECEDENTS <b style={{ color: T.text, letterSpacing: 0, fontSize: 12 }}>{precs.length}</b></span>
                <span>TREATIES <b style={{ color: T.text, letterSpacing: 0, fontSize: 12 }}>{(I.treaties || []).length}</b></span>
              </div>
              <div className="grid gap-2 mt-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(128px, 1fr))" }}>
                <Meter icon={"⚖"} n="AUTHORITY" v={I.authority == null ? 50 : I.authority} sub="Whether the world obeys." />
                <Meter icon={"⛩"} n="IRON FAVOUR" v={I.favour} sub={I.favour >= 70 ? "Mifune leaves the door open when you work late." : I.favour >= 45 ? "Tetsu is satisfied, which is as warm as it gets." : "Mifune has asked twice how the work is going."} />
                <Meter icon={"◎"} n="WORLD TRUST" v={trustAvg} sub="The five pans, taken together." />
                <Meter icon={"☷"} n="LEGITIMACY" v={I.legit == null ? 50 : I.legit} sub="Whether anybody thinks it was fair." />
              </div>
              <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12, marginTop: 8, fontStyle: "italic" }}>{ironMood({ authority: I.authority == null ? 50 : I.authority, legit: I.legit == null ? 50 : I.legit }, trustAvg)}</div>
            </div>

            <div className="flex flex-wrap gap-1.5 mt-3">
              {[["hall", "The Hall"], ["book", "Book of Precedent"], ["court", "The Court"], ["treaties", "Treaties"], ["record", "The Record"]].map(([id, n2]) => (
                <button key={id} onClick={() => ironAct("tab", id)}
                  style={{ background: tab === id ? IRON : T.panel2, color: tab === id ? "#0b0d11" : T.soft, border: "1px solid " + (tab === id ? IRON : T.line), borderRadius: 99 }}
                  className="px-3 py-1.5 text-xs font-semibold">{n2}{id === "hall" && ((I.petitions || []).some((p) => !p.done && c.year >= p.year) || I.scandal || I.staffEvent || I.defiance) ? " •" : ""}{id === "treaties" && I.treatyOffer ? " •" : ""}</button>
              ))}
            </div>

            {tab === "hall" && (
              <>
                <Label>THE FIVE PANS</Label>
                <div className="grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(118px, 1fr))" }}>
                  {ns.map((v) => {
                    const t = cl(I.trust[v] == null ? 50 : I.trust[v]);
                    const out = (I.walked || []).includes(v);
                    const col = out ? T.dim : t >= 62 ? T.good : t >= 38 ? IRON : T.blood;
                    return (
                      <div key={v} style={{ background: T.panel2, border: "1px solid " + (out ? T.blood + "55" : T.line), borderRadius: 10, opacity: out ? .7 : 1 }} className="p-2.5">
                        <div style={{ fontFamily: SERIF, fontSize: 12.5 }} className="font-bold">{vName2(v).replace("gakure", "")}{v === c.village ? " · home" : ""}</div>
                        <div style={{ height: 3, background: "rgba(0,0,0,.5)", borderRadius: 99, marginTop: 6 }}>
                          <div style={{ width: t + "%", height: "100%", background: col, borderRadius: 99, transition: "width .6s" }} />
                        </div>
                        <div style={{ color: col, fontSize: 12, marginTop: 4, letterSpacing: ".08em" }}>{out ? "WALKED OUT" : t >= 62 ? "trusts the Scales" : t >= 38 ? "watching" : "close to leaving"}</div>
                        {out && <button onClick={() => ironAct("invite", v)} disabled={c.actions < 1} style={{ color: IRON, fontSize: 12, marginTop: 4 }}>send an envoy</button>}
                      </div>
                    );
                  })}
                </div>

                {I.defiance && (
                  <Card col={T.blood}>
                    <Kicker col={T.blood}>{vName2(I.defiance.nation).toUpperCase()} {I.defiance.warrant ? "CALLS THE WARRANT AN ACT OF AGGRESSION" : "DOES NOT RECOGNISE THE RULING"}</Kicker>
                    <Prose>They have refused {I.defiance.what}. The Scales have no army of their own. Whatever you do now is the whole of the court's authority, and if you do nothing for a year, every other nation will learn what that authority is worth.</Prose>
                    <Row label="Send the samurai" sub="Mifune's men at their gate. It works. The Land of Iron will not lend them often." right="Samurai" onClick={() => ironAct("defy", "samurai")} disabled={c.actions < 1} tone={IRON} />
                    <Row label="Call on the other four" sub="Ask the nations that trust you to enforce it with you. Needs two of them. It can start a war of its own." right="Coalition" onClick={() => ironAct("defy", "coalition")} disabled={c.actions < 1} />
                    <Row label="Go and enforce it yourself" sub="Walk to their gate with it in your coat. They will send somebody to meet you." right="Fight" onClick={() => ironAct("defy", "self")} disabled={c.actions < 1} tone={T.blood} />
                    <Row label={I.defiance.warrant ? "Withdraw the warrant" : "Let it stand unenforced"} sub="They will be grateful. Nobody else will." right="Yield" onClick={() => ironAct("defy", "yield")} disabled={c.actions < 1} />
                  </Card>
                )}

                {I.scandal && IRON_SCANDALS[I.scandal.id] && (() => {
                  const S = IRON_SCANDALS[I.scandal.id];
                  const fill = (t) => t.replace("{v}", vName2(I.scandal.v));
                  return (
                    <Card col={T.blood}>
                      <Kicker col={T.blood}>SCANDAL AT TETSU {"·"} {S.n.toUpperCase()}</Kicker>
                      <Prose>{S.t(I.scandal)}</Prose>
                      {S.opts.map(([id, n2, d2]) => <Row key={id} label={fill(n2)} sub={fill(d2)} right="Decide" onClick={() => ironAct("scandal", id)} disabled={c.actions < 1} />)}
                      <div style={{ color: T.dim, fontSize: 12 }}>Leave it for a year and the last of these happens by itself, with interest.</div>
                    </Card>
                  );
                })()}

                {I.staffEvent && I.staff && I.staff[I.staffEvent.post] && (() => {
                  const e = I.staffEvent; const s = I.staff[e.post];
                  return (
                    <Card>
                      <Kicker>{ironPostName(e.post).toUpperCase()} {"·"} {s.name.toUpperCase()}</Kicker>
                      {e.kind === "poach" ? (
                        <>
                          <Prose>{s.name} has been offered a position by {vName2(e.v)}. Loyalty {s.loyalty}. They have not answered yet, and they have told you so, which is something.</Prose>
                          <Row label="Match the offer" sub={"Out of your own stipend: " + money(80000) + "."} right="Match" onClick={() => ironAct("staffevent", "match")} />
                          <Row label="Remind them of the oath" sub="It works on people who meant it." right="Oath" onClick={() => ironAct("staffevent", "oath")} />
                          <Row label="Let them go" sub="With thanks." right="Release" onClick={() => ironAct("staffevent", "release")} />
                        </>
                      ) : (
                        <>
                          <Prose>You know now that {s.name} is {staffSecret(s)}. They do not yet know that you know.</Prose>
                          <Row label="Dismiss them quietly" sub="The post is empty by the afternoon." right="Dismiss" onClick={() => ironAct("staffevent", "dismiss")} />
                          <Row label="Hand them to Mifune" sub="The Land of Iron deals with its own, and with anybody else in its hall." right="Mifune" onClick={() => ironAct("staffevent", "mifune")} />
                          <Row label="Keep them, and tell them you know" sub="Loyalty is sometimes just knowing somebody could have ruined you and did not." right="Keep" onClick={() => ironAct("staffevent", "keep")} />
                        </>
                      )}
                    </Card>
                  );
                })()}

                {(I.petitions || []).filter((p) => !p.done && c.year >= p.year).map((p) => {
                  const G = PETITION_GROUNDS[p.ground] || PETITION_GROUNDS.evidence;
                  return (
                    <Card key={"pet" + p.id}>
                      <Kicker>PETITION FOR RECONSIDERATION {"·"} No. {p.no} {"·"} FROM {p.byLabel.toUpperCase()}</Kicker>
                      <div style={{ fontFamily: SERIF, fontSize: 14.5 }} className="font-bold mb-1">{p.title}</div>
                      <Prose><b>{G.n}.</b> {G.d}</Prose>
                      {p.investigated && <div style={{ color: p.genuine ? T.good : T.blood, fontSize: 12 }} className="mb-2">Your samurai: {p.genuine ? "the petition is sound." : "the petition is thinner than it looks."}</div>}
                      <Row label="Reject it" sub="Right if the petition is thin. A second wrong if it is not." right="Reject" onClick={() => ironAct("petition", { id: p.id, choice: "reject" })} disabled={c.actions < 1} />
                      {!p.investigated && <Row label="Order an investigation" sub={staffOf(c, "investigator") ? "Your investigator goes. It costs nothing but a week." : "A samurai goes. It costs some of Tetsu's patience."} right="Look" onClick={() => ironAct("petition", { id: p.id, choice: "investigate" })} />}
                      <Row label="Reopen the case" sub="Back on the docket, with everything already heard still on file." right="Reopen" onClick={() => ironAct("petition", { id: p.id, choice: "reopen" })} disabled={c.actions < 1} />
                      <Row label="Revise it in part" sub="Give them something. Not everything." right="Revise" onClick={() => ironAct("petition", { id: p.id, choice: "revise" })} disabled={c.actions < 1} />
                      <Row label="Overturn it" sub="The ruling is reversed. Reversals cost authority, and too many make a court nobody has to obey." right="Overturn" onClick={() => ironAct("petition", { id: p.id, choice: "overturn" })} disabled={c.actions < 1} tone={T.blood} />
                    </Card>
                  );
                })}

                {c.vault && c.vault.alert && (
                  <Card col={T.blood}>
                    <Kicker col={T.blood}>IRON VAULT ALERT {"·"} CELL {c.vault.alert.cell}</Kicker>
                    <Prose>{c.vault.alert.name} is out of their cell. CODE {c.vault.alert.code} is running and the Warden is waiting for your word.</Prose>
                    <button onClick={() => openVault()} style={{ background: T.blood, color: "#fff", borderRadius: 8 }} className="px-3 py-1.5 text-xs font-bold">Go to the Vault</button>
                  </Card>
                )}

                <div className="flex gap-2 flex-wrap mt-4">
                  <button onClick={() => openIndict()} style={{ background: T.blood, color: "#fff", borderRadius: 8 }} className="px-3 py-1.5 text-xs font-bold">The Indictment Roll</button>
                  <button onClick={() => openVault()} style={{ background: T.panel2, border: "1px solid " + IRON + "66", color: IRON, borderRadius: 8 }} className="px-3 py-1.5 text-xs font-bold">The Iron Vault</button>
                </div>
                <Label col={IRON}>BEFORE THE SCALES</Label>
                {(I.docket || []).filter((x) => !x.done).length === 0 && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs">Nothing has come up the Iron road this year. It will.</div>}
                {(I.docket || []).filter((x) => !x.done).map((x) => (
                  <Row key={x.no} label={x.title}
                    sub={partyLabel(x.a) + " v. " + partyLabel(x.b) + (x.reopened ? " · reopened" : "") + (x.home ? " · your own village" : "") + (x.envelope && !x.envelope.done ? " · something was left on your chair" : "") + (x.heard.length ? " · part heard" : "")}
                    right={"No. " + x.no} onClick={() => ironAct("case", x.no)} disabled={c.actions < 1} tone={x.kind === "ceasefire" || x.kind === "beastright" ? T.blood : null} />
                ))}

                <Label>THE ACCORDS</Label>
                <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">
                  {(I.heard || 0) < 5 ? "Law for all five is not written by somebody the five have only just met. Rule on five disputes first." : "Bring a law before the five. Each nation votes with its faith in you, bent by what it thinks of the idea and by whether it thinks you are fair. Three ayes binds all five."}
                </div>
                {(I.accords || []).map((id) => { const A = IRON_ACCORDS.find((x) => x.id === id); return A ? <Row key={id} label={A.n} sub={A.d} right="In force" disabled tone={T.good} /> : null; })}
                {(I.heard || 0) >= 5 && IRON_ACCORDS.filter((A) => !accordOn(c, A.id)).map((A) => {
                  const f = (I.failed || []).filter((x) => x.id === A.id).pop();
                  const wait = f && c.year - f.year < 5;
                  return <Row key={A.id} label={A.n} sub={A.d + (wait ? " · failed in " + f.year + "; not again yet" : "")} right={wait ? "Wait" : "Propose"} onClick={() => ironAct("propose", A.id)} disabled={wait || c.actions < 1} />;
                })}
                {I.lastVote && (
                  <div style={{ color: T.dim, fontSize: 12, marginTop: 6 }}>
                    Last vote ({(IRON_ACCORDS.find((x) => x.id === I.lastVote.id) || {}).n}, {I.lastVote.year}): {I.lastVote.votes.map((x) => vName2(x.v).replace("gakure", "") + " " + (x.walked ? "absent" : x.yes ? "aye" : "nay")).join(" · ")}
                  </div>
                )}

                {(I.ledger || []).length > 0 && (
                  <>
                    <Label>THE IRON LEDGER</Label>
                    <div style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: 10 }} className="p-3">
                      {(I.ledger || []).slice(-12).reverse().map((l, i) => (
                        <div key={i} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12, marginBottom: 5 }}>
                          <span style={{ color: T.dim, fontSize: 12 }}>{l.y} AH{"  "}</span>{l.txt}
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </>
            )}

            {tab === "book" && (
              <>
                <Label col={IRON}>THE IRON BOOK OF PRECEDENT</Label>
                {precs.length === 0 && <Prose it>The Book is empty. Every ruling you make on the merits is written into it, and every later case on the same question arrives with your answer already on the page.</Prose>}
                {Object.keys(DOCTRINES).filter((d) => precs.some((p) => p.doctrine === d)).map((d) => (
                  <div key={d}>
                    <Label>{DOCTRINES[d].n.toUpperCase()}</Label>
                    <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12, fontStyle: "italic" }} className="mb-2">{DOCTRINES[d].q}</div>
                    {precs.filter((p) => p.doctrine === d).slice().reverse().map((p) => (
                      <div key={p.id} style={{ background: T.panel2, border: "1px solid " + (p.landmark ? IRON + "88" : T.line), borderLeft: "3px solid " + (p.overturned ? T.dim : p.landmark ? IRON : T.line), borderRadius: 10, opacity: p.overturned ? .65 : 1 }} className="p-3 mb-2">
                        <div className="flex justify-between items-baseline gap-2">
                          <span style={{ fontFamily: SERIF, fontSize: 14.5, textDecoration: p.overturned ? "line-through" : "none" }} className="font-bold">{p.landmark ? "★ " : ""}{p.name}</span>
                          <span style={{ color: T.dim, fontSize: 12, whiteSpace: "nowrap" }}>{p.year} AH</span>
                        </div>
                        <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5, marginTop: 4, fontStyle: "italic" }}>{"“"}{p.holding}{"”"}</div>
                        <div style={{ color: T.dim, fontSize: 12, marginTop: 4 }}>
                          {DOCTRINES[d][p.pole]} {"·"} {p.by === c.name ? "your ruling" : p.by}{p.cites ? " · followed " + p.cites + "×" : ""}{p.distinguished ? " · distinguished " + p.distinguished + "×" : ""}
                          {p.overturned ? <span style={{ color: T.blood }}>{" · OVERTURNED " + p.overturned}</span> : p.landmark ? <span style={{ color: IRON }}>{" · LANDMARK"}</span> : null}
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </>
            )}

            {tab === "court" && (
              <>
                <Label col={IRON}>THE COURT OF THE IRON SCALES</Label>
                <Prose it>A court is more than a chair. Each of these posts changes what you can see and do in the hall. Each of them is a person, with a village, a price and possibly a secret. Salaries come out of your stipend: {money(12000)} a year each.</Prose>
                <div style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: 10 }} className="p-3 mb-2">
                  <div className="flex justify-between items-baseline gap-2"><span style={{ fontFamily: SERIF, fontSize: 14 }} className="font-bold">Prison Warden {"·"} {VAULT_WARDEN.name}</span><span style={{ color: T.dim, fontSize: 12 }}>appointed by the Land of Iron</span></div>
                  <div style={{ color: T.dim, fontSize: 12 }}>Kage-level {"·"} power {grade(VAULT_WARDEN.lvl)} {"·"} not yours to replace</div>
                </div>
                {IRON_POSTS.map((po) => {
                  const s = (I.staff || {})[po.id];
                  const cands = (I.cands && I.cands[po.id] && I.cands[po.id].list) || [];
                  return (
                    <div key={po.id} style={{ background: T.panel2, border: "1px solid " + (s ? IRON + "55" : T.line), borderRadius: 10 }} className="p-3 mb-2">
                      <div className="flex justify-between items-baseline gap-2">
                        <span style={{ fontFamily: SERIF, fontSize: 14 }} className="font-bold">{po.n}{s ? " · " + s.name : ""}</span>
                        {s && <button onClick={() => ironAct("fire", po.id)} style={{ color: T.dim, fontSize: 12 }}>dismiss</button>}
                      </div>
                      <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12 }}>{po.d}</div>
                      {s ? (
                        <div style={{ color: T.soft, fontSize: 12, marginTop: 4 }}>
                          Age {s.age} {"·"} {staffFrom(s)} {"·"} {s.trait} {"·"} loyalty {s.loyalty} {"·"} skill {s.skill} {"·"} since {s.since}
                          <div style={{ color: T.dim, fontFamily: SERIF, fontStyle: "italic" }}>{s.about}</div>
                          {s.secret && s.secret.known && <div style={{ color: T.blood }}>You know: {staffSecret(s)}.</div>}
                        </div>
                      ) : (
                        <div className="mt-2">
                          {cands.map((cd, i) => (
                            <Row key={i} label={cd.name + ", " + cd.age} sub={staffFrom(cd) + " · " + cd.trait + " · loyalty " + cd.loyalty + " · skill " + grade(cd.skill) + ": " + cd.about} right="Appoint" onClick={() => ironAct("hire", { post: po.id, i })} disabled={c.actions < 1} />
                          ))}
                          {!cands.length && <div style={{ color: T.dim, fontSize: 12 }}>Nobody has applied this year.</div>}
                        </div>
                      )}
                    </div>
                  );
                })}
              </>
            )}

            {tab === "treaties" && (
              <>
                <Label col={IRON}>THE TREATY WEB</Label>
                <div style={{ background: "rgba(0,0,0,.25)", border: "1px solid " + T.line, borderRadius: 12 }} className="p-2">
                  <Web />
                  <div style={{ color: T.dim, fontSize: 12, textAlign: "center" }}>Solid: a treaty drawn at Tetsu {"·"} dashed grey: a treaty broken {"·"} red: at war now</div>
                </div>
                {I.treatyOffer && (() => {
                  const T0 = I.treatyOffer;
                  const pv = TREATY_PROVS.filter((x) => ironProv.includes(x.id));
                  return (
                    <Card>
                      <Kicker>A TREATY TO DRAW {"·"} {vName2(T0.a).toUpperCase()} AND {vName2(T0.b).toUpperCase()}</Kicker>
                      <Prose>After {T0.title}, both have said they would sign a treaty written at Tetsu. It would be called The Treaty of {T0.place}. Choose what goes in it. The claimant is {vName2(T0.a)}; every clause pleases one of them more than the other, and both have to sign.</Prose>
                      <div className="flex flex-wrap gap-1.5 mb-2">
                        {TREATY_PROVS.map((x) => (
                          <button key={x.id} title={x.d} onClick={() => ironAct("prov", x.id)}
                            style={{ background: ironProv.includes(x.id) ? IRON : T.panel2, color: ironProv.includes(x.id) ? "#0b0d11" : T.soft, border: "1px solid " + T.line, borderRadius: 99 }}
                            className="px-2.5 py-1 text-xs font-semibold">{x.n}</button>
                        ))}
                      </div>
                      {pv.length > 0 && <div style={{ color: T.dim, fontSize: 12 }} className="mb-2">{pv.map((x) => x.n + ": " + x.d).join(" ")}</div>}
                      <div className="flex gap-2">
                        <button onClick={() => ironAct("treaty", "propose")} disabled={!pv.length || c.actions < 1} style={{ background: pv.length ? IRON : T.panel2, color: pv.length ? "#0b0d11" : T.dim, borderRadius: 8 }} className="px-3 py-1.5 text-xs font-bold">Put it to both of them</button>
                        <button onClick={() => ironAct("treaty", "drop")} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.soft, borderRadius: 8 }} className="px-3 py-1.5 text-xs">Let it go</button>
                      </div>
                    </Card>
                  );
                })()}
                <Label>SIGNED AT TETSU</Label>
                {(I.treaties || []).length === 0 && <Prose it>No treaties yet. After a border, a ceasefire, a debt or a courier is settled, the two nations may be willing to put something in writing.</Prose>}
                {(I.treaties || []).slice().reverse().map((t, i) => (
                  <div key={i} style={{ background: T.panel2, border: "1px solid " + T.line, borderLeft: "3px solid " + (t.broken ? T.dim : IRON), borderRadius: 10, opacity: t.broken ? .65 : 1 }} className="p-3 mb-2">
                    <div className="flex justify-between items-baseline gap-2"><span style={{ fontFamily: SERIF, fontSize: 14 }} className="font-bold">{t.name}</span><span style={{ color: t.broken ? T.blood : T.dim, fontSize: 12 }}>{t.broken ? "BROKEN " + t.broken : t.year + " AH"}</span></div>
                    <div style={{ color: T.dim, fontSize: 12 }}>{vName2(t.a)} and {vName2(t.b)} {"·"} {t.provs.map((id) => (TREATY_PROVS.find((x) => x.id === id) || { n: id }).n.toLowerCase()).join(", ")}</div>
                  </div>
                ))}
              </>
            )}

            {tab === "record" && (() => { const R = ironRecord(c); return <RecordView R={R} who={c.name} from={I.since} to={null} />; })()}
          </>
        )}
      </Modal>
    );
  })());
}

export function benchModal(game) {
  const { modal, c, benchCase, setBenchCase, setModal, benchAct, benchRiders, openIndict, openVault } = game;
  return (modal === "bench" && (() => {
    const b = c.bench || { seat: null, docket: [], prison: [], fair: 50, heard: 0 };
    const seat = benchSeat(c);
    const cs = seat && benchCase != null ? (b.docket || []).find((x) => x.no === benchCase && !x.done) : null;
    const ch = cs ? chargeOf(cs) : null;
    const serving = (b.prison || []).filter((x) => x.status === "serving");
    const past = (b.prison || []).filter((x) => x.status !== "serving");
    const STEPS = [
      { id: "pros", n: "Hear the prosecution", d: "What the village says happened, and what it has to show for saying it." },
      { id: "def", n: "Hear the defence", d: "The other account. Sometimes there is one." },
      { id: "ask", n: "Question the defendant", d: "Put it to them directly and watch what they do with it." },
      { id: "wit", n: "Call a witness", d: "Somebody who was there, or somebody who has been told they were there." },
      { id: "file", n: "Send for the service record", d: "Everything the village already wrote down about this person." },
      { id: "anbu", n: "Have ANBU verify it", d: "They will actually go and look. It costs you standing and it is remembered." },
      { id: "ti", n: "Hand them to Torture and Interrogation", d: "The Yamanaka go into their head and come out with the truth and with everybody else's names. If they turn out to be innocent, it cannot be undone." },
    ];
    /* what the evidence is telling you, without telling you the answer */
    const ev = cs ? cs.evidence : 0;
    const read = ev >= 80 ? "The file is overwhelming." : ev >= 62 ? "The weight of it is against them."
      : ev >= 45 ? "It could go either way and everybody in the hall knows it."
      : ev >= 26 ? "There is not much here." : "There is almost nothing here at all.";
    const evCol = ev >= 62 ? T.blood : ev >= 45 ? T.gold : T.good;

    return (
      <Modal wide title={seat ? seat.n.toUpperCase() : "THE TRIBUNAL"} accent={T.gold} onClose={() => { setBenchCase(null); setModal(null); }}>
        {/* ------------- a hearing in progress ------------- */}
        {cs && ch ? (
          <>
            <button onClick={() => benchAct("back")} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.soft, borderRadius: 8 }}
              className="px-3 py-1.5 text-xs font-bold mb-3">{"← the docket"}</button>
            {cs.extreme && (
              <div style={{ background: "rgba(0,0,0,.4)", border: "1px solid " + T.blood + "77", borderLeft: "3px solid " + T.blood, borderRadius: 10 }} className="p-3 mb-3">
                <div style={{ color: T.blood, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mb-1">THE HALL IS CLOSED TO THE PUBLIC</div>
                <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }}>
                  This one was not on the stack. A village gets a case like this perhaps once in a generation, and it does not go back to being the same village afterwards, whichever way you decide it.
                </div>
              </div>
            )}
            <div style={{ ...glass(cs.extreme ? T.blood : T.gold) }} className="p-3.5 mb-3">
              <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="font-bold">CASE {cs.no} {"·"} {cs.year} AH{cs.extreme ? " · EXTRAORDINARY" : ""}</div>
              <div style={{ fontFamily: SERIF, fontSize: 20, lineHeight: 1.1 }} className="font-bold mt-1">{ch.n}</div>
              <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5, marginTop: 6 }}>
                The village says {cs.name} {ch.line}.
              </div>
              {cs.how ? (
                <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12, marginTop: 6, fontStyle: "italic" }}>{cs.how}</div>
              ) : null}
            </div>

            {cs.escalated && ch.note && (
              <div style={{ background: "rgba(0,0,0,.35)", border: "1px solid " + T.blood + "66", borderLeft: "3px solid " + T.blood, borderRadius: 10 }} className="p-3 mb-3">
                <div style={{ color: T.blood, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mb-1">CHARGED UP</div>
                <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }}>{ch.note}</div>
              </div>
            )}
            {cs.surrendered && (
              <div style={{ background: "rgba(0,0,0,.3)", border: "1px solid " + T.gold + "66", borderLeft: "3px solid " + T.gold, borderRadius: 10 }} className="p-3 mb-3">
                <div style={{ color: T.gold, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mb-1">{cs.resigned ? "THE HAT CAME OFF BEFORE THE HEARING" : "THEY CAME IN ON THEIR OWN"}</div>
                <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }}>
                  {cs.resigned
                    ? "They walked into the tower alone and handed over the document themselves. Continued service was untenable the moment it existed, so the resignation went in that same morning and the Daimyo accepted it. The seat has already moved. What is left for this hall is the sentence, and a court has always counted a surrender: the fair outcome here is a reduced one, five to ten years, or house arrest, while the others on that page answer for their own parts in it."
                    : "Nobody brought them. They walked in and said it themselves, which a court has always counted in their favour. People who hand themselves in are nearly always the people who did it."}
                </div>
              </div>
            )}
            {cs.coOf && roleOf(cs) && (
              <div style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: 10 }} className="p-3 mb-3">
                <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mb-1">THEIR PART IN IT</div>
                <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }}>
                  Named on the document {cs.coOf} {cs.coOfSurrendered ? "carried in" : "was charged over"}. The charge against them is that they {roleOf(cs).n}, and they are tried on that, not on the whole of it.
                </div>
              </div>
            )}
            <div style={{ color: T.dim, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mb-2">{cs.fled ? "THE DOCK IS EMPTY" : "THE DOCK"}</div>
            <div style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: 12 }} className="p-3 mb-3">
              <div className="flex items-baseline justify-between gap-2">
                <span style={{ fontFamily: SERIF, fontSize: 16 }} className="font-bold">{cs.name}</span>
                <span style={{ color: cs.rank === "Kage" ? T.blood : T.gold, fontSize: 12, letterSpacing: ".14em", fontWeight: 800 }}>{(cs.resigned ? "Former " + ((VILLAGES.find((v) => v.id === c.village) || {}).kage || "Kage") : cs.rank).toUpperCase()}</span>
              </div>
              <div style={{ color: T.dim, fontSize: 12 }} className="mt-1">
                Age {cs.age} {"·"} power {grade(cs.pw)} {"·"} {cs.fled ? "over the border before anybody reached the gate" : "pleads " + (cs.plea === "guilty" ? "guilty" : cs.plea === "silent" ? "nothing at all" : "not guilty")}
              </div>
              {cs.fromNetwork ? (
                <div style={{ color: T.gold, fontSize: 12, marginTop: 4 }}>Named by {cs.fromNetwork} under the delve.</div>
              ) : null}
            </div>

            <div className="flex items-center gap-2 mb-1">
              <span style={{ color: T.dim, letterSpacing: ".22em", fontSize: 12 }} className="font-bold">THE EVIDENCE</span>
              <span style={{ color: evCol, fontSize: 12, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{ev}</span>
            </div>
            <span style={{ display: "block", height: 5, background: "rgba(0,0,0,.5)", borderRadius: 99 }} className="mb-1">
              <span style={{ display: "block", width: ev + "%", height: "100%", background: evCol, borderRadius: 99 }} />
            </span>
            <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12 }} className="mb-3">{read}{cs.revealed ? " ANBU has been and looked." : ""}</div>

            {cs.pressure && (
              <div style={{ background: "rgba(255,255,255,.03)", border: "1px solid " + T.line, borderLeft: "3px solid " + (cs.pressure.want ? T.blood : T.line), borderRadius: 10 }} className="p-3 mb-3">
                <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mb-1">FROM OUTSIDE THE HALL</div>
                <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12 }}>{cs.pressure.txt}</div>
              </div>
            )}

            <div style={{ color: T.dim, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mb-2">THE HEARING</div>
            {STEPS.map((st) => (
              <Row key={st.id} label={st.n} sub={st.d}
                right={cs.steps.includes(st.id) ? "Heard" : "Hear"}
                onClick={() => benchAct("hear", st.id)}
                disabled={cs.steps.includes(st.id) || (st.id === "anbu" && c.standing < 30) || (st.id === "ti" && BENCH_SEATS.indexOf(seat) < 1)} />
            ))}

            {cs.facts.length > 0 && (
              <>
                <div style={{ color: T.dim, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mb-2 mt-4">TESTIMONY</div>
                {cs.facts.map((f, i) => (
                  <div key={i} style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: 10 }} className="p-2.5 mb-2">
                    <div className="flex justify-between items-baseline gap-2">
                      <span style={{ color: f.t === "DEFENCE" ? T.good : f.t === "PROSECUTION" ? T.blood : T.gold, letterSpacing: ".16em", fontSize: 12 }} className="font-bold">{f.t}</span>
                      {f.w ? <span style={{ color: f.w > 0 ? T.blood : T.good, fontSize: 12, fontWeight: 700 }}>{f.w > 0 ? "+" : ""}{f.w}</span> : null}
                    </div>
                    <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5, marginTop: 3 }}>{f.txt}</div>
                  </div>
                ))}
              </>
            )}

            {cs.fled ? (
              <>
                <div style={{ color: T.blood, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mb-1 mt-4">THERE IS NOBODY TO SENTENCE</div>
                <div style={{ color: T.soft, fontFamily: SERIF }} className="text-xs mb-3">
                  {cs.name} was across the border before anybody reached the gate, and whatever they were carrying went with them.
                  A sentence needs somebody standing in the hall. What you can sign is the other thing.
                </div>
                <Row label="List them S-rank and send the hunter-nin"
                  sub="Tried in absentia, into the Bingo Book at the top page, and an elite squad goes into foreign territory without asking that country first. They are to be killed and the property recovered."
                  right="Sign the order" onClick={() => benchAct("hunt")} disabled={c.actions < 1} tone={T.blood} />
                <Row label="Leave it to the diplomats"
                  sub="No order, no squad, no incident in somebody else's country. The route stays open and whoever holds it knows the village blinked."
                  right="Dismiss" onClick={() => benchAct("rule", "dismiss")} disabled={c.actions < 1} />
              </>
            ) : (
            <>
            <div style={{ color: T.blood, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mb-1 mt-4">THE SENTENCE</div>
            <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">
              Nobody can make you pass the right one. The record keeps both what you did and what it was worth.
            </div>
            <div style={{ color: T.dim, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mb-1 mt-3">AND ALSO</div>
            <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">
              Attach these to whatever you pass. Hard labour and stripped of rank are two decisions, and a court makes both of them in the same breath. Everything you hang on a sentence counts as part of what you took.
            </div>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {RIDERS.map((rd) => {
                const on = benchRiders.includes(rd.id);
                const seatIdx = BENCH_SEATS.indexOf(seat);
                const locked2 = rd.seat != null && seatIdx < rd.seat;
                return (
                  <button key={rd.id} onClick={() => !locked2 && benchAct("rider", rd.id)} title={rd.d}
                    style={{ background: on ? T.gold : T.panel2, color: on ? "#0b0d11" : locked2 ? T.dim : T.soft,
                      border: "1px solid " + (on ? T.gold : T.line), borderRadius: 99, opacity: locked2 ? .45 : 1,
                      cursor: locked2 ? "default" : "pointer" }}
                    className="px-3 py-1.5 text-xs font-semibold">{rd.n.replace(/^and /, "")}{locked2 ? " \u00b7 higher bench" : ""}</button>
                );
              })}
            </div>
            {benchRiders.length > 0 && (
              <div style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: 10 }} className="p-2.5 mb-3">
                {benchRiders.map((r) => {
                  const rd = RIDERS.find((x) => x.id === r); if (!rd) return null;
                  return <div key={r} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12, marginBottom: 3 }}>
                    <span style={{ color: T.gold }}>{rd.n}</span> {rd.d}</div>;
                })}
              </div>
            )}

            {SENTENCES.map((sn) => {
              /* the heavy end is not a magistrate's to reach for */
              const seatIdx = BENCH_SEATS.indexOf(seat);
              const locked = (sn.sev >= 6 && seatIdx < 1) || (sn.sev >= 8 && seatIdx < 2) || (sn.vanish && seatIdx < 2);
              const rid = benchRiders.filter((r) => { const R = RIDERS.find((x) => x.id === r); return R && R.ok(sn, cs); });
              const extra = riderSev(rid);
              return (
                <Row key={sn.id} label={sn.n + (rid.length ? " " + rid.map((r) => (RIDERS.find((x) => x.id === r) || {}).n).join(" ") : "")}
                  sub={sn.d + (benchRiders.length && rid.length < benchRiders.length ? " \u00b7 " + (benchRiders.length - rid.length) + " of your riders do not apply to this one." : "")}
                  right={locked ? "Not your bench" : sn.years ? (sn.years >= 99 ? "Life" : sn.years + "y") : sn.combat ? "Fight" : "Rule"}
                  onClick={() => benchAct("rule", sn.id)} disabled={locked || c.actions < 1}
                  tone={sn.death || sn.vanish ? T.blood : sn.free ? T.good : extra ? T.gold : null} />
              );
            })}
            {(() => {
              /* what the execution will actually look like for this rank */
              const ex = executionOf(cs.rank);
              return (
                <div style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: 10 }} className="p-3 mt-3">
                  <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mb-1">IF IT COMES TO THE LAST ONE</div>
                  <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12 }}>
                    {ex.style} for a {cs.rank.toLowerCase()}: {ex.where}, by {ex.by}.
                    {ex.secret ? " Nothing is announced." : ""}{ex.burn ? " Hunter-nin burn the body afterwards; nothing is left to read." : ex.family ? " The body goes home to the family." : ""}
                    {" They go to the Yamanaka wing first either way, because nobody at rank is put down until the village is certain they acted alone."}
                  </div>
                </div>
              );
            })()}
            </>
            )}
          </>
        ) : (
          <>
            {/* ------------- the bench itself ------------- */}
            {seat ? (
              <div style={{ ...glass(T.gold) }} className="p-3.5 mb-3">
                <div style={{ fontFamily: SERIF, fontSize: 19, lineHeight: 1.1 }} className="font-bold">{seat.n}</div>
                <div style={{ color: T.dim, fontSize: 12, marginTop: 3 }}>{seat.d}</div>
                <div className="flex flex-wrap gap-3 mt-3" style={{ fontSize: 12, letterSpacing: ".14em", color: T.dim }}>
                  <span>HEARD <b style={{ color: T.text, letterSpacing: 0, fontSize: 12 }}>{b.heard || 0}</b></span>
                  <span>CONVICTED <b style={{ color: T.blood, letterSpacing: 0, fontSize: 12 }}>{b.convicted || 0}</b></span>
                  <span>ACQUITTED <b style={{ color: T.good, letterSpacing: 0, fontSize: 12 }}>{b.acquitted || 0}</b></span>
                  <span>IN THE CELLS <b style={{ color: T.text, letterSpacing: 0, fontSize: 12 }}>{serving.length}</b></span>
                </div>
                <div className="flex items-center gap-2 mt-3">
                  <span style={{ color: T.dim, fontSize: 12, letterSpacing: ".14em" }}>FAIRNESS</span>
                  <span style={{ flex: 1, height: 4, background: "rgba(0,0,0,.5)", borderRadius: 99 }}>
                    <span style={{ display: "block", width: cl(b.fair == null ? 50 : b.fair) + "%", height: "100%", background: (b.fair || 50) >= 62 ? T.good : (b.fair || 50) >= 38 ? T.gold : T.blood, borderRadius: 99 }} />
                  </span>
                  <span style={{ color: T.dim, fontSize: 12 }}>{cl(b.fair == null ? 50 : b.fair)}</span>
                </div>
                <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12, marginTop: 6 }}>
                  {(b.fair || 50) >= 74 ? "They say you read the file before you read the room."
                    : (b.fair || 50) >= 50 ? "You are thought of as a bench that can be argued in front of."
                    : (b.fair || 50) >= 30 ? "Advocates have started asking which day of the week they are listed on."
                    : "People in this village have stopped expecting the hall to be about what happened."}
                </div>
              </div>
            ) : (
              <p style={{ color: T.dim, fontFamily: SERIF }} className="text-sm mb-3">
                Somebody decides what happens to a chunin who walked off a post, a jonin who sold a roster, an ANBU who did not stop.
                It is not the Kage and it is not the council. It is whoever will sit in the hall and hear it.
              </p>
            )}

            {b.duel && (
              <div style={{ background: "rgba(0,0,0,.35)", border: "1px solid " + T.gold + "66", borderRadius: 12 }} className="p-3 mb-3">
                <div style={{ color: T.gold, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mb-1">THE HALL HAS BEEN CLEARED</div>
                <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }}>
                  {b.duel.name}, {b.duel.rank}, is waiting in it. You named the old way, so the charge is answered with hands and you are the one standing across from them.
                </div>
                <Row label="Go down into the hall" sub="If they are still standing at the end of it, the charge is answered and that is the finding." right="Fight" onClick={() => benchAct("duel")} tone={T.gold} />
              </div>
            )}
            {b.incoming && (
              <div style={{ background: "rgba(0,0,0,.35)", border: "1px solid " + T.blood + "66", borderRadius: 12 }} className="p-3 mb-3">
                <div style={{ color: T.blood, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mb-1">SOMEBODY HAS COME BACK</div>
                <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }}>
                  {b.incoming.name} is in the country. {b.incoming.why ? "They were " + b.incoming.why + " and they were sentenced by you." : "You sentenced them."} They are not hiding.
                </div>
                <Row label="Go and meet them" sub="They will not stop coming and the village cannot post a guard on you for ever." right="Fight" onClick={() => benchAct("face")} tone={T.blood} />
              </div>
            )}

            {seat && (seat.id === "tribunal" || seat.id === "high") && (
              <div className="flex gap-2 flex-wrap mt-3">
                <button onClick={() => openIndict()} style={{ background: T.blood, color: "#fff", borderRadius: 8 }} className="px-3 py-1.5 text-xs font-bold">Indict a shinobi of {homeName(c)}</button>
                <button onClick={() => openVault()} style={{ background: T.panel2, border: "1px solid " + IRON + "66", color: IRON, borderRadius: 8 }} className="px-3 py-1.5 text-xs font-bold">The Iron Vault</button>
              </div>
            )}
            {/* the docket */}
            {seat && (
              <>
                <div style={{ color: T.gold, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mb-2 mt-3">THE DOCKET</div>
                {(b.docket || []).filter((x) => !x.done).length === 0 && (
                  <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">Nothing listed. The clerk will have more by next year; they always do.</div>
                )}
                {(b.docket || []).filter((x) => !x.done).map((x) => {
                  const ch2 = chargeOf(x);
                  return <Row key={x.no} label={x.name + " · " + (x.resigned ? "Former " + ((VILLAGES.find((v) => v.id === c.village) || {}).kage || "Kage") : x.rank)}
                    sub={ch2.n + (x.coOf ? " · on " + x.coOf + "'s document" : "") + (x.fromNetwork ? " · named under the delve by " + x.fromNetwork : "") + (x.surrendered ? " · handed themselves in" : "") + (x.fled ? " · already over the border" : "") + (x.extreme ? " · the hall will be closed" : "") + (x.steps.length ? " · part heard" : "") + (x.pressure && x.pressure.want ? " · somebody is watching this one" : "")}
                    right={"Case " + x.no} onClick={() => benchAct("case", x.no)} disabled={c.actions < 1} tone={x.rank === "Kage" ? T.blood : null} />;
                })}
              </>
            )}

            {/* taking a seat */}
            <div style={{ color: T.dim, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mb-2 mt-4">THE SEATS</div>
            {BENCH_SEATS.map((sq) => {
              const held = seat && seat.id === sq.id;
              const idx = BENCH_SEATS.indexOf(sq);
              const have = seat ? BENCH_SEATS.indexOf(seat) : -1;
              const ok = c.rank >= sq.rank && c.standing >= sq.standing && (b.heard || 0) >= sq.heard;
              return <Row key={sq.id} label={sq.n}
                sub={sq.d + ", needs " + rankLabel(c, sq.rank) + ", standing " + sq.standing + (sq.heard ? ", " + sq.heard + " cases heard" : "")}
                right={held ? "Yours" : idx <= have ? "Behind you" : ok ? "Take it" : "Locked"}
                onClick={() => benchAct("take", sq.id)}
                disabled={held || idx <= have || !ok || c.actions < 1}
                tone={ok && !held && idx > have ? T.gold : null} />;
            })}
            {seat && <Row label="Give up the bench" sub="Hand the robes back. The docket goes to somebody else and so does the blame." right="Stand down" onClick={() => benchAct("leave")} />}

            {/* the register */}
            {(serving.length > 0 || past.length > 0) && (
              <>
                <div style={{ color: T.dim, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mb-2 mt-4">THE PRISON REGISTER</div>
                {serving.map((pr, i) => (
                  <Row key={"s" + i} label={pr.name + " · " + pr.rank}
                    sub={pr.charge + " · " + pr.sentence.toLowerCase() + " · " + pr.served + " served" + (pr.years >= 99 ? "" : ", " + Math.max(0, pr.left) + " to run") + (pr.sealed ? " · chakra sealed" : "") + (pr.unjust ? " · they did not do it" : "")}
                    right={seat ? "Pardon" : ""} onClick={() => benchAct("pardon", (b.prison || []).indexOf(pr))}
                    disabled={!seat || c.actions < 1} tone={pr.unjust ? T.blood : null} />
                ))}
                {past.slice(-8).reverse().map((pr, i) => (
                  <Row key={"p" + i} label={pr.name + " · " + pr.rank}
                    sub={pr.charge + " · " + (pr.status === "escaped" ? "escaped in " + pr.out : pr.status === "died" ? "died inside in " + pr.out : pr.status === "pardoned" ? "pardoned in " + pr.out : "released in " + pr.out)}
                    right="" disabled />
                ))}
              </>
            )}

            {(b.hunts || []).length > 0 && (
              <>
                <div style={{ color: T.blood, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mb-2 mt-4">HUNTER ORDERS</div>
                {(b.hunts || []).slice(-8).reverse().map((h, i) => (
                  <Row key={"h" + i} label={h.name + " \u00b7 " + h.rank}
                    sub={h.charge + " \u00b7 " + (!h.done ? "S-rank, squad in the field, " + h.years + " year" + (h.years === 1 ? "" : "s") + " out"
                      : h.result === "killed" ? "found and killed in " + h.out
                      : h.result === "lost" ? "the squad did not come back: " + h.out
                      : "the file went cold in " + h.out)}
                    right="" disabled tone={!h.done ? T.blood : null} />
                ))}
              </>
            )}
            {/* what you have already decided */}
            {(b.precedents || []).length > 0 && (
              <>
                <div style={{ color: T.dim, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mb-2 mt-4">THE RECORD OF THIS BENCH</div>
                <div style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: 10 }} className="p-3">
                  {(b.precedents || []).slice(-12).reverse().map((pd, i) => (
                    <div key={i} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12, marginBottom: 5 }}>
                      <span style={{ color: T.dim, fontSize: 12 }}>{pd.y} AH{"  "}</span>{pd.txt}
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </Modal>
    );
  })());
}

export function courtModal(game) {
  const { modal, V, c, setModal, daimyoAct, courtAct, pw } = game;
  return (modal === "court" && (() => {
    const land = V ? V.land : c.land;
    const ct = c.court || { favour: 0, post: null };
    const ds = c.daimyoSeat;
    const dm = c.daimyo && c.daimyo[c.village] ? c.daimyo[c.village] : null;
    if (ds) {
      return (
        <Modal wide title={("DAIMYO OF THE " + ds.land).toUpperCase()} accent={T.gold} onClose={() => setModal(null)}>
          <div style={{ ...glass(T.gold) }} className="p-4 mb-3">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div>
                <div style={{ fontFamily: SERIF, fontSize: 22, lineHeight: 1 }} className="font-bold">The {ds.land}</div>
                <div style={{ color: T.dim, fontSize: 12, marginTop: 4 }}>
                  Held since {AH(ds.since)} · {ds.years || 0} year{(ds.years || 0) === 1 ? "" : "s"} on the seat · {ds.how === "seized" ? "taken by force" : "named by the court"}
                </div>
              </div>
              <div className="text-right">
                <div style={{ color: (ds.unrest || 20) > 65 ? T.bad : (ds.unrest || 20) > 40 ? T.gold : T.good, fontSize: 12, letterSpacing: ".2em", fontWeight: 800 }}>UNREST {ds.unrest || 20}</div>
                <div style={{ color: T.dim, fontSize: 12 }}>tax {["none", "raised", "heavy", "crushing"][ds.tax || 0]}{ds.army ? " · " + ds.army * 1200 + " samurai" : ""}</div>
              </div>
            </div>
            <div style={{ color: T.soft, fontFamily: SERIF }} className="text-sm mt-2">
              Every hidden village in this country is funded out of your treasury and every Kage in it is signed into their seat by your hand. None of them can say that out loud without it sounding like a threat.
            </div>
          </div>
          {DAIMYO_ACTS.map((a) => {
            if (a.id === "stipend") return (
              <div key={a.id} className="mb-2">
                <Row label={a.n} sub={a.d} right={ds.stipend ? cap(ds.stipend) : "Unset"} disabled />
                <div className="grid grid-cols-3 gap-2 mb-2">
                  {[["generous", "Generous", "-" + money(300000)], ["hold", "Hold it", "no change"], ["lean", "Lean", "+" + money(200000)]].map(([k, n2, sub]) => (
                    <button key={k} onClick={() => daimyoAct("stipend", k)} disabled={c.actions < 1}
                      style={{ background: ds.stipend === k ? T.gold + "22" : T.panel, border: "1px solid " + (ds.stipend === k ? T.gold : T.line), color: T.text, borderRadius: 10 }} className="sl-ab px-2 py-2 text-left">
                      <div className="text-xs font-bold">{n2}</div><div style={{ color: T.dim, fontSize: 12 }}>{sub}</div>
                    </button>
                  ))}
                </div>
              </div>
            );
            return <Row key={a.id} label={a.n} sub={a.d}
              right={a.id === "tax" ? ["none", "raised", "heavy", "crushing"][ds.tax || 0] : a.id === "levy" ? money(400000) : a.id === "decree" ? (ds.edicts || 0) + " issued" : "Do it"}
              onClick={() => daimyoAct(a.id)} disabled={c.actions < 1 || (a.id === "tax" && (ds.tax || 0) >= 3)}
              tone={a.id === "court" ? T.good : a.id === "levy" ? T.blood : null} />;
          })}
        </Modal>
      );
    }
    const canClaim = (ct.favour || 0) >= 55;
    const canSeize = power(c) >= 70;
    return (
      <Modal wide title={("THE COURT OF THE " + land).toUpperCase()} accent={T.gold} onClose={() => setModal(null)}>
        <p style={{ color: T.soft, fontFamily: SERIF }} className="text-sm mb-3">
          {dm ? dm.name + " rules the " + land + " and has never thrown a kunai in their life. " : "The " + land + " is ruled from a residence three days' ride from here. "}
          The daimyo signs your village's budget, and the fastest way for a shinobi to matter at that level is to be in the room when the decisions are made.
        </p>
        <div style={{ ...glass(T.gold) }} className="p-3.5 mb-3">
          <div className="flex justify-between items-baseline">
            <div style={{ color: T.gold, fontSize: 12, letterSpacing: ".22em" }} className="font-bold">FAVOUR AT COURT</div>
            <b style={{ color: T.gold, fontVariantNumeric: "tabular-nums" }}>{ct.favour || 0}</b>
          </div>
          <div style={{ height: 5, background: "rgba(0,0,0,.5)", borderRadius: 99, overflow: "hidden", marginTop: 7 }}>
            <div className="sl-fill" style={{ width: cl(ct.favour || 0) + "%", height: "100%", background: "linear-gradient(90deg," + T.gold + "88," + T.gold + ")", borderRadius: 99 }} />
          </div>
          <div style={{ color: T.dim, fontSize: 12, marginTop: 6 }}>
            {ct.post ? "You hold a post: " + (COURT_POSTS.find((x) => x.id === ct.post) || {}).n + "." : "You hold no post at court."}
            {ct.married ? " You have married into the ruling house." : ""}
            {" "}Fifty-five favour and they will consider you for the seat itself.
          </div>
        </div>
        {!ct.post && (
          <>
            <div style={{ color: T.dim, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mb-2">TAKE A POST</div>
            {COURT_POSTS.map((p2) => (
              <Row key={p2.id} label={p2.n} sub={p2.d + " Requires " + rankLabel(c, p2.need.rank || 0) + (p2.need.int ? ", Intellect at " + grade(p2.need.int) : "") + (p2.need.standing ? ", standing " + p2.need.standing : "") + "."}
                right="Apply" onClick={() => courtAct("post", p2.id)} disabled={c.actions < 1} />
            ))}
          </>
        )}
        <div style={{ color: T.dim, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mt-4 mb-2">WORKING THE COURT</div>
        <Row label="Spend a season at court" sub="Be useful in ways nobody writes down. It is slow and it is how everyone who ever got there did it." right="+favour" onClick={() => courtAct("serve")} disabled={c.actions < 1} />
        {!ct.married && !c.spouse && <Row label="Marry into the ruling house" sub="A cousin of the daimyo, arranged by four people who are not you. Worth twenty-five favour and a permanent seat at the table." right="Match" onClick={() => courtAct("marry")} disabled={c.actions < 1} tone={T.gold} />}
        <div style={{ color: T.gold, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mt-4 mb-2">THE SEAT ITSELF</div>
        <Row label="Put yourself forward for the seat" sub={canClaim ? "The court has spent years getting used to you. When the seat next falls open, they might not look past you." : "You need fifty-five favour before anyone at court would say your name in that sentence. You have " + (ct.favour || 0) + "."}
          right={canClaim ? "Claim" : "Locked"} onClick={() => courtAct("claim")} disabled={!canClaim || c.actions < 1} tone={canClaim ? T.gold : null} />
        <Row label="Take the country by force" sub={canSeize ? "Walk into the residence with people who answer to you. The court will call it a transition because the alternative is saying what it was." : "Requires power A. You are at " + grade(pw) + "."}
          right={canSeize ? "+30 infamy" : "Locked"} onClick={() => courtAct("seize")} disabled={!canSeize || c.actions < 1} tone={canSeize ? T.blood : null} />
      </Modal>
    );
  })());
}

export function summitModal(game) {
  const { modal, isLeader, c, summitAgenda, V, setModal, setSummitAgenda, summitPick, setSummitPick, rule } = game;
  return (modal === "summit" && isLeader(c) && (() => {
    const clanMode = eraOf(c).hideVillages;
    const AGENDAS = [
      { id: "alliance", n: "A war alliance", d: "They swear to your side. It means nothing until you call them and it means everything when they come." },
      { id: "pact", n: "Non-aggression", d: "Nobody at this table marches on anybody else at this table. The easiest thing in the room to sign and the most useful." },
      { id: "hunt", n: "A joint hunt", d: "Shared bingo book, shared hunter-nin, one command. Needs two signatures to mean anything.", cost: 40000 },
      { id: "trade", n: "Trade and road terms", d: "Open the roads, fix the rates, split the tariffs. Unglamorous and it pays for the next war." },
      { id: "beast", n: "A beast accord", d: "Every host declared, every transfer announced. Nobody wants to go first." },
    ];
    const seats = clanMode
      ? liveClans(c).filter((x) => x !== c.clan).map((x) => ({ key: x, name: "the " + x + " clan", note: "Led by " + headOf(c, x) }))
      : VILLAGES.filter((v) => v.id !== c.village && villageExists(c, v.id) && c.kages[v.id] && !c.destroyed.includes(v.name)).map((v) => ({ key: v.id, name: v.name, note: c.kages[v.id].title + " " + c.kages[v.id].name }));
    const ag = AGENDAS.find((a) => a.id === summitAgenda) || AGENDAS[0];
    const host = c.founded ? c.founded.name : clanMode ? "the " + c.clan + " clan" : V.name;
    return (
      <Modal wide title={clanMode ? "CALL THE CLANS" : "THE KAGE SUMMIT"} accent={T.gold} onClose={() => setModal(null)}>
        <p style={{ fontFamily: SERIF, color: T.soft }} className="text-sm mb-3">
          {host} is hosting. What gets signed in this room binds until somebody tears it up, and everybody who walks out of it tells their own version.
        </p>
        <div style={{ color: T.gold, letterSpacing: ".2em", fontSize: 12 }} className="mb-2 font-bold">THE AGENDA</div>
        {AGENDAS.map((a) => (
          <button key={a.id} onClick={() => setSummitAgenda(a.id)}
            style={{ background: summitAgenda === a.id ? T.gold + "22" : T.panel, border: "1px solid " + (summitAgenda === a.id ? T.gold : T.line), borderRadius: 8 }}
            className="w-full text-left px-3 py-2 mb-1.5">
            <div className="text-sm font-semibold" style={{ color: summitAgenda === a.id ? T.gold : T.soft }}>{a.n}{a.cost ? " \u00b7 " + money(a.cost) : ""}</div>
            <div style={{ color: T.dim, fontSize: 12, lineHeight: 1.3 }}>{a.d}</div>
          </button>
        ))}
        <div style={{ color: T.gold, letterSpacing: ".2em", fontSize: 12 }} className="mt-4 mb-2 font-bold">PRESENT</div>
        {seats.length === 0 && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">There is nobody left to invite.</div>}
        {seats.map((st) => {
          const on = summitPick.includes(st.key);
          const allied = c.rule.allies.includes(st.key);
          const atWar = c.war && (c.war.foes || []).some((f) => f.key === st.key);
          const pact = c.pacts && c.pacts[st.key] > c.year;
          return (
            <button key={st.key} onClick={() => setSummitPick(on ? summitPick.filter((x) => x !== st.key) : summitPick.concat([st.key]))}
              style={{ background: on ? T.gold + "18" : T.panel, border: "1px solid " + (on ? T.gold : T.line), borderRadius: 8 }}
              className="w-full text-left px-3 py-2.5 mb-1.5 flex items-center gap-3">
              <span style={{ width: 16, height: 16, borderRadius: 4, border: "1px solid " + (on ? T.gold : T.line), background: on ? T.gold : "transparent", color: ON(), fontSize: 12, lineHeight: "15px", textAlign: "center" }}>{on ? "\u2713" : ""}</span>
              <span style={{ flex: 1 }}>
                <span className="text-sm font-semibold" style={{ color: on ? T.text : T.soft }}>{cap(st.name)}</span>
                <span style={{ color: T.dim, display: "block", fontSize: 12 }}>
                  {st.note}{allied ? " \u00b7 sworn to you" : ""}{pact ? " \u00b7 pact holding" : ""}{atWar ? " \u00b7 at war with you" : ""}
                </span>
              </span>
            </button>
          );
        })}
        {summitPick.length > 0 && (
          <div style={{ background: T.panel2, border: "1px solid " + T.gold + "66", borderRadius: 8 }} className="p-3 mt-2">
            <div style={{ fontFamily: SERIF }} className="text-sm mb-2">
              {ag.n}: {summitPick.length} seat{summitPick.length === 1 ? "": "s"} at the table.
            </div>
            <button onClick={() => { rule("summit", { agenda: summitAgenda, invited: summitPick.slice() }); setSummitPick([]); }}
              style={{ background: T.gold, color: ON(), borderRadius: 8 }} className="w-full py-2.5 font-bold text-sm">Open the summit</button>
          </div>
        )}
      </Modal>
    );
  })());
}
