/* modals/law */
import { prisoner } from "../systems/second.js";
import { Mug } from "./person.jsx";
import { Court } from "./court.jsx";
import React from "react";
import { SERIF, T, inkOf, onGold, readable } from "../core/theme.js";
import { VILLAGES } from "../data/villages.js";
import { eraOf } from "../data/shinobi.js";
import { AH } from "../world/calendar.js";
import { summitGuards, summitHeat, summitLive } from "../law/summit.js";
import { AKATSUKI_PROTOCOLS, VAULT_ALERT_OPTS, VAULT_CODES, VAULT_DESIG, VAULT_RINGS, WARRANTS,
  indictRoster, vDesig, vaultCode, vaultDesig, vaultInit } from "../law/vault.js";
import { AMNESTY_REASONS, IRON, ironNations } from "../law/scales.js";
import { cap } from "../world/kagelines.js";
import { joinList } from "../war/greatwars.js";
import { vName2, there, ledBy } from "../world/incidents.js";
import { headOf, liveClans } from "../world/village.js";
import { cl, money, power } from "../core/helpers.js";
import { DAIMYO_ACTS } from "../world/court.js";
import { ON, glass } from "../ui/art.jsx";
import { Modal, Row, Lbl, Sure } from "../ui/pieces.jsx";
import { grade } from "../core/grades.js";

export function summitraidModal(game) {
  const { modal, c, ripple, summitAct, setModal } = game;
  return (modal === "summitraid" && c.summit && (() => {
    const s2 = c.summit;
    const heat = summitHeat(s2);
    const heatWord = ["Nobody has noticed you yet.", "They know that somebody is here, and guard the doors.", "The alarm has been raised, and the guards have closed the hall.", "Everybody in the building is fighting you. You can only leave by fighting."][heat];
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
            <span style={{ color: col, fontSize: 12, fontWeight: 800 }}>{t.dead ? "Down" : kind === "kage" ? "Seat" : "Guard"}</span>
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
          <div className="flex flex-wrap gap-3 mt-3" style={{ fontSize: 12, color: T.dim }}>
            <span>Seats <b style={{ color: T.text, letterSpacing: 0, fontSize: 12 }}>{summitLive(s2).length}/{s2.kages.length}</b></span>
            <span>Guard <b style={{ color: T.text, letterSpacing: 0, fontSize: 12 }}>{summitGuards(s2).length}/{s2.guards.length}</b></span>
            <span>Down <b style={{ color: T.blood, letterSpacing: 0, fontSize: 12 }}>{s2.kills.length}</b></span>
            <span>With you <b style={{ color: T.gold, letterSpacing: 0, fontSize: 12 }}>{crewLive.length}</b></span>
          </div>
        </div>

        {!s2.started && (
          <>
            <Lbl>Battle Plan</Lbl>
            <div style={{ color: T.soft, fontSize: 13.5, lineHeight: 1.45 }} className="mb-2">
              If you go alone, it is easier to stay unseen. Others cost money and help you to get out again, but some of them may be killed.
            </div>
            <Row label={crewLive.length ? "Bring another" : "Put word out for others"}
              sub={"Missing-nin who want to be known, or owe somebody a favor. " + money(120000 + (s2.crew || []).length * 80000) + ", and they can still say no."}
              right={(s2.crew || []).length + "/3"} onClick={() => summitAct("recruit")}
              disabled={(s2.crew || []).length >= 3 || c.ryo < 120000 + (s2.crew || []).length * 80000} tone={T.gold} />
            {crewLive.length ? (
              <div style={{ color: T.soft, fontSize: 12, marginBottom: 10 }}>
                With you: {joinList(crewLive.map((x) => x.name))}.
              </div>
            ) : null}
          </>
        )}

        <Lbl c={T.blood}>The Table</Lbl>
        <div className="grid gap-2 mb-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))" }}>
          {s2.kages.map((t, i) => <Tile key={"k" + i} t={t} i={i} kind="kage" />)}
        </div>
        <Lbl>The Guard</Lbl>
        <div className="grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))" }}>
          {s2.guards.map((t, i) => <Tile key={"g" + i} t={t} i={i} kind="guard" />)}
        </div>
        <div style={{ color: T.soft, fontSize: 13.5, lineHeight: 1.45 }} className="mt-3">
          If you attack the guard first, it takes longer, but fewer people can stop you later. If you attack one of the Kage at once, everybody in the room fights you.
          {c.actions < 1 ? " You have no actions left this year." : ""}
        </div>
        <button onClick={() => summitAct("leave")}
          style={{ background: T.panel2, border: "1px solid " + T.line, color: T.text, borderRadius: 10 }}
          className="w-full mt-4 py-2.5 font-bold text-xs tracking-widest">
          {s2.kills.length ? "LEAVE" : "LEAVE WITHOUT A FIGHT"}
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
    const Label = ({ children, col }) => <Lbl c={col}>{children}</Lbl>;
    return (
      <Modal wide title="THE IRON VAULT" accent={IRON} onClose={() => setModal(null)}>
        <div style={{ ...glass(IRON) }} className="p-3.5 mb-1">
          <div className="pg-who"><Mug c={c} n={V.warden.name} h={{ g: "m", age: 58, vid: "iron" }} size={84} /><div>
          <Lbl>The Warden</Lbl>
          <div style={{ fontFamily: SERIF, fontSize: 19 }} className="font-bold mt-1">{V.warden.name}</div>
          <div style={{ color: inkOf(IRON), fontSize: 12 }}>{V.warden.title}, power {grade(V.warden.lvl)}</div>
          <div style={{ color: T.soft, fontSize: 14, marginTop: 6, lineHeight: 1.45 }}>{V.warden.about}</div></div></div>
          <div className="flex flex-wrap gap-3 mt-3" style={{ fontSize: 12, color: T.dim }}>
            <span>Held <b style={{ color: T.text, letterSpacing: 0, fontSize: 12 }}>{held.length}</b></span>
            <span>Attempts <b style={{ color: T.text, letterSpacing: 0, fontSize: 12 }}>{V.attempts || 0}</b></span>
            <span>Escapes <b style={{ color: V.escapes ? T.blood : T.good, letterSpacing: 0, fontSize: 12 }}>{V.escapes || 0}</b></span>
            <span>Emergencies Called <b style={{ color: T.text, letterSpacing: 0, fontSize: 12 }}>{V.incidents || 0}</b></span>
          </div>
          <div className="flex gap-2 mt-3 flex-wrap">
            <button onClick={() => { setRuleSec(null); setModal("rulebook"); }} style={{ background: T.panel2, border: "1px solid " + IRON + "66", color: inkOf(IRON), borderRadius: 8 }} className="px-3 py-1.5 text-xs font-bold">Read the Rules</button>
            <button onClick={() => vaultAct("spar")} disabled={c.actions < 1} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.soft, borderRadius: 8 }} className="px-3 py-1.5 text-xs font-bold">Spar with the Warden</button>
          </div>
        </div>
        {V.alert && V.inmates[V.alert.i] && (() => {
          const x = V.inmates[V.alert.i]; const dg = vDesig(vaultDesig(c, x));
          return (
            <div style={{ background: "rgba(60,0,0,.45)", border: "1px solid " + T.blood, borderLeft: "4px solid " + T.blood, borderRadius: 12 }} className="p-3 mt-3">
              <Lbl c={T.blood}>Iron Vault Alert {"·"} Cell {V.alert.cell} has been breached</Lbl>
              <div style={{ color: T.soft, fontSize: 14, lineHeight: 1.45 }} className="mb-2">{x.name}, <span style={{ color: readable(dg.col) }}>{dg.n}</span>, power {grade(x.pw)}, has broken out. Code {V.alert.code} has been called: {(vaultCode(V.alert.code) || { n: "" }).n.toLowerCase()}. The Warden is keeping the corridor closed, and waits for your order.</div>
              {auth || (c.iron && c.iron.seated) ? VAULT_ALERT_OPTS.map((o) => (
                <Row key={o.id} label={o.n} sub={o.d} right="Order" onClick={() => vaultAct("alert", o.id)} disabled={o.id === "fight" && c.actions < 1} tone={o.id === "sacrifice" || o.id === "fight" ? T.blood : null} />
              )) : <div style={{ color: T.dim, fontSize: 12 }}>Only the Arbiter can decide this. Until then the Warden follows the rules of the Vault.</div>}
            </div>
          );
        })()}
        <div className="flex flex-wrap gap-1.5 mt-3">
          {VAULT_DESIG.map((d) => {
            const n = held.filter((x) => vaultDesig(c, x) === d.id).length;
            return <span key={d.id} title={d.d} style={{ border: "1px solid " + d.col + "88", color: readable(d.col), borderRadius: 99, fontSize: 12 }} className="px-2 py-0.5 font-bold">{d.n} {"·"} {n}</span>;
          })}
        </div>
        {[2, 1, 0].map((ri) => {
          const here = held.filter((x) => x.ring === ri);
          return (
            <div key={ri}>
              <Label col={ri === 2 ? T.blood : IRON}>{VAULT_RINGS[ri].n} {"·"} {here.length}</Label>
              <div style={{ color: T.soft, fontSize: 13.5, lineHeight: 1.45 }} className="mb-2">{VAULT_RINGS[ri].d}</div>
              {here.length === 0 && <div style={{ color: T.dim, fontSize: 12 }} className="mb-2">Empty.</div>}
              {here.map((x) => {
                const PR = x.protocol ? AKATSUKI_PROTOCOLS[x.protocol] : null;
                return (
                  <div key={x.i} style={{ background: T.panel2, border: "1px solid " + (PR ? T.blood + "55" : T.line), borderRadius: 10 }} className="p-3 mb-2 pg-who"><Mug c={c} n={x.name} h={{ age: x.age, vid: x.from, rogue: 1, id: x.id, g: x.g }} size={60} /><div>
                    <div className="flex justify-between items-baseline gap-2">
                      <span style={{ fontFamily: SERIF, fontSize: 16 }} className="font-bold">{x.name}</span>
                      <span style={{ color: inkOf(IRON), fontSize: 12, whiteSpace: "nowrap" }}>Power {grade(x.pw)}</span>
                    </div>
                    <div style={{ color: T.dim, fontSize: 12, marginTop: 2 }}>
                      <span style={{ color: readable(vDesig(vaultDesig(c, x)).col), fontWeight: 800 }}>{vDesig(vaultDesig(c, x)).n}</span> {"·"} {x.rank}{x.from ? " · " + vName2(x.from) : " · no village"}{x.age ? " · age " + x.age : ""} {"·"} held since {x.since}
                    </div>
                    <div style={{ color: T.soft, fontSize: 14, marginTop: 4, lineHeight: 1.45 }}>{cap(x.crime)}.</div>
                    {PR && (
                      <div style={{ color: T.blood, fontSize: 12, marginTop: 5 }}>
                        Protocol {PR.n} {"·"} code {PR.code} {"·"} <span style={{ color: T.soft }}>{PR.never}</span>
                      </div>
                    )}
                    <div className="pg-bs">
                      <button onClick={() => vaultAct("interrogate", x.i)} disabled={c.actions < 1 || x.asked === c.year} style={{ color: x.asked === c.year ? T.dim : inkOf(IRON) }}>{x.asked === c.year ? "Questioned this year" : "Question them"}</button>
                      {prisoner(c, x.name) && <button data-do="cell" onClick={() => setModal("prison")} style={{ color: T.gold }}>Visit</button>}
                      {PR && <button onClick={() => { setRuleSec(x.protocol); setModal("rulebook"); }} style={{ color: T.soft }}>Read the protocol</button>}
                      {auth && <Sure ask="Press again to sign it" onSure={() => vaultAct("execute", x.i)} disabled={c.actions < 1} style={{ color: x.protocol === "hidan" ? T.dim : T.blood }}>{x.protocol === "hidan" ? "Cannot be executed" : "Execute"}</Sure>}
                      {c.iron && c.iron.seated && <button onClick={() => setAmnestyFor(amnestyFor && amnestyFor.src === "vault" && amnestyFor.i === x.i ? null : { src: "vault", i: x.i })} style={{ color: T.gold }}>Amnesty</button>}
                    </div>
                    {amnestyFor && amnestyFor.src === "vault" && amnestyFor.i === x.i && (
                      <div className="mt-2">
                        <div style={{ color: T.dim, fontSize: 12 }} className="font-bold mb-1">Release Them, for</div>
                        <div className="flex flex-wrap gap-1.5">
                          {AMNESTY_REASONS.map((r) => <button key={r} onClick={() => vaultAct("amnesty", { i: x.i, reason: r })} disabled={c.actions < 1} style={{ background: T.panel2, border: "1px solid " + T.gold + "66", color: T.gold, borderRadius: 99 }} className="px-2.5 py-1 text-xs">{r}</button>)}
                        </div>
                      </div>
                    )}
                  </div></div>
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
                  <span style={{ color: l.code === "ADMISSION" || l.code === "INTERROGATION" ? inkOf(IRON) : T.blood, fontSize: 12, fontWeight: 800 }}>{l.y} {"·"} {l.code}</span>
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
    const H = ({ children }) => <Lbl c={IRON}>{children}</Lbl>;
    const Pp = ({ children }) => <div style={{ color: T.soft, fontSize: 14, lineHeight: 1.55 }} className="mb-2">{children}</div>;
    const ids = Object.keys(AKATSUKI_PROTOCOLS);
    const shown = ruleSec ? ids.filter((k) => k === ruleSec) : ids;
    return (
      <Modal wide title="THE RULES OF THE IRON VAULT" accent={IRON} onClose={() => setModal("vault")}>
        <div style={{ fontFamily: SERIF, fontSize: 18 }} className="font-bold">The Rules of the Iron Vault</div>
        <div style={{ color: T.dim, fontSize: 12 }} className="mb-2">Written by the Land of Iron. Every guard has to know them. They are written on slate, because one of the prisoners can turn into paper.</div>
        {ruleSec && <button onClick={() => setRuleSec(null)} style={{ color: inkOf(IRON), fontSize: 12 }} className="mb-2">{"←"} All the Rules</button>}
        {!ruleSec && (
          <>
            <H>I. What the Vault is</H>
            <Pp>The five great nations send their most dangerous prisoners here, because the prison belongs to none of them. Only the Land of Iron and the Arbiter of the Iron Scales can give it orders. {c.vault && c.vault.escapes ? "For thirty years nobody escaped. Since then, " + (c.vault.escapes === 1 ? "one prisoner has" : c.vault.escapes + " prisoners have") + "." : "Nobody has escaped in the last thirty years."}</Pp>
            <H>II. The Three Rings</H>
            {VAULT_RINGS.map((r, i) => <Pp key={i}><b>{r.n}.</b> {r.d}</Pp>)}
            <H>III. The Six Designations</H>
            <Pp>Every prisoner gets a designation at the gate. It is a word, and not a number, so that every guard understands it at once when somebody shouts it.</Pp>
            {VAULT_DESIG.map((d) => <Pp key={d.id}><b style={{ color: readable(d.col) }}>{d.n}.</b> {d.d}</Pp>)}
            <H>IV. Admission</H>
            <Pp>1. Every inmate is stripped, searched twice by two different guards, and searched a third time by the Warden if they are going to the Deep.</Pp>
            <Pp>2. Chakra suppression seals are cut at the gate, before the inmate has taken a step inside.</Pp>
            <Pp>3. A Yamanaka looks into the mind of every inmate, to make sure that nobody else is hidden in it.</Pp>
            <Pp>4. For everybody who goes to the Deep, there are rules made for this person alone. They are followed from the first minute.</Pp>
          </>
        )}
        <H>{ruleSec ? "Containment Protocol" : "V. the Akatsuki, by Name"}</H>
        {!ruleSec && <Pp>Every member of the Akatsuki can do something else, so there are different rules for each of them. One rule is the most important one for each. If it is broken, the prisoner can escape.</Pp>}
        {shown.map((k) => {
          const PR = AKATSUKI_PROTOCOLS[k];
          return (
            <div key={k} style={{ background: T.panel2, border: "1px solid " + T.line, borderLeft: "3px solid " + T.blood, borderRadius: 10 }} className="p-3 mb-3">
              <div className="flex justify-between items-baseline gap-2">
                <span style={{ fontFamily: SERIF, fontSize: 16 }} className="font-bold">{PR.n}</span>
                <span style={{ color: T.blood, fontSize: 12, fontWeight: 800 }}>Code {PR.code}</span>
              </div>
              <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12, marginTop: 3, fontStyle: "italic" }}>{PR.threat}</div>
              <ol style={{ margin: "8px 0 6px 18px", listStyle: "decimal" }}>
                {PR.measures.map((m, i) => <li key={i} style={{ color: T.soft, fontSize: 14, marginBottom: 3, lineHeight: 1.45 }}>{m}</li>)}
              </ol>
              <div style={{ color: T.blood, fontSize: 12, marginTop: 4 }}><b>The one rule:</b> <span style={{ color: T.text }}>{PR.never}</span></div>
              <div style={{ color: T.dim, fontSize: 12, marginTop: 4 }}><b>If it comes to Section VII:</b> {PR.exec}</div>
            </div>
          );
        })}
        {!ruleSec && (
          <>
            <H>VI. Emergency Procedures</H>
            <Pp>There is one word for every kind of emergency. As soon as somebody shouts it, every guard does what is written here, in this order.</Pp>
            {VAULT_CODES.map((cd) => (
              <div key={cd.code} style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: 10 }} className="p-3 mb-2">
                <div className="flex justify-between items-baseline gap-2">
                  <span style={{ color: cd.code === "FINAL SEAL" ? T.blood : inkOf(IRON), fontSize: 12, fontWeight: 800 }}>Code {cd.code}</span>
                  <span style={{ color: T.dim, fontSize: 12 }}>{cd.n}</span>
                </div>
                <div style={{ color: T.dim, fontSize: 12, marginTop: 4 }}><b>Called when:</b> {cd.trigger}</div>
                <ol style={{ margin: "6px 0 4px 18px", listStyle: "decimal" }}>
                  {cd.acts.map((a, i) => <li key={i} style={{ color: T.soft, fontSize: 14, marginBottom: 2, lineHeight: 1.45 }}>{a}</li>)}
                </ol>
                <div style={{ color: T.soft, fontSize: 12 }}><b style={{ color: T.dim }}>What will be done:</b> {cd.done}</div>
              </div>
            ))}
            <H>VII. The Warden's Authority</H>
            <Pp>The Warden commands every guard, sealer and samurai inside the Vault, and takes orders from the Arbiter of the Iron Scales. Under Code FINAL SEAL the Warden may kill an inmate without a trial, if there is no other way to stop them. This has to be reported within an hour. It has happened twice in thirty years.</Pp>
            <H>VIII. Execution</H>
            <Pp>An execution in the Vault is ordered only by the Arbiter of the Iron Scales or a village's high bench, in writing. It is carried out in the Deep, before the Warden and two witnesses, and whoever signed the order has to be there. Hunter-nin burn the body within an hour, so that nobody can sell it, learn from it or bring it back with a technique. If the rules for this inmate say how it has to be done, it is done in this way.</Pp>
            <H>IX. Visits and Interrogation</H>
            <Pp>Nobody visits the Deep alone. Prisoners in the Deep are questioned once a year at most, in writing and through a slot in the door. The Warden or the second in command has to be there. A Yamanaka examines everybody who comes back from there.</Pp>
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
        <div style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-3">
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
            <Lbl c={T.blood}>The Indictment</Lbl>
            <div style={{ fontFamily: SERIF, fontSize: 16 }} className="font-bold">{sel.name}</div>
            <div style={{ color: T.dim, fontSize: 12 }}>{sel.rank} {"·"} {vName2(sel.from)}{sel.age ? " · age " + sel.age : ""} {"·"} power {grade(sel.pw)}</div>
            <div style={{ color: T.dim, fontSize: 12 }} className="font-bold mt-3 mb-1">The Charge</div>
            <div className="flex flex-wrap gap-1.5">
              {INDICT_CHARGES.map((ch, i) => (i === 6 && !sel.kage) ? null : (
                <button key={i} onClick={() => setIndict((d) => ({ ...d, charge: i }))}
                  style={{ background: indict.charge === i ? T.gold : T.panel2, color: indict.charge === i ? onGold() : T.soft, border: "1px solid " + T.line, borderRadius: 99 }}
                  className="px-2.5 py-1 text-xs font-semibold">{ch}</button>
              ))}
            </div>
            <div style={{ color: T.dim, fontSize: 12 }} className="font-bold mt-3 mb-1">The Page</div>
            <div className="flex gap-1.5">
              {["S", "A", "B", "C"].map((t) => (
                <button key={t} onClick={() => setIndict((d) => ({ ...d, tier: t }))}
                  style={{ background: indict.tier === t ? T.blood : T.panel2, color: indict.tier === t ? "#fff" : T.soft, border: "1px solid " + T.line, borderRadius: 8, minWidth: 44 }}
                  className="px-3 py-1.5 text-xs font-bold">{t}-rank</button>
              ))}
            </div>
            <div style={{ color: T.dim, fontSize: 12 }} className="font-bold mt-3 mb-1">The Warrant</div>
            <div className="flex flex-wrap gap-1.5">
              {WARRANTS.map((w) => (
                <button key={w.id} title={w.d} onClick={() => setIndict((d) => ({ ...d, warrant: w.id }))}
                  style={{ background: (indict.warrant || "capture") === w.id ? IRON : T.panel2, color: (indict.warrant || "capture") === w.id ? "#0b0d11" : T.soft, border: "1px solid " + T.line, borderRadius: 99 }}
                  className="px-2.5 py-1 text-xs font-semibold">{w.n}</button>
              ))}
            </div>
            <div style={{ color: T.dim, fontSize: 14, marginTop: 4, lineHeight: 1.45 }}>{(WARRANTS.find((w) => w.id === (indict.warrant || "capture")) || WARRANTS[0]).d}</div>
            {sel.kage && <div style={{ color: T.blood, fontSize: 14, marginTop: 8, lineHeight: 1.45 }}>This is a sitting Kage. {sc === "world" ? "Their village will say that the court has taken a side, and may leave it." : "Your own village will see it as an attack on its leader."}</div>}
            <div className="flex gap-2 mt-3">
              <button onClick={() => indictAct()} disabled={c.actions < 1} style={{ background: T.blood, color: "#fff", borderRadius: 8 }} className="px-4 py-2 text-xs font-bold">Enter them in the Bingo Book</button>
              <button onClick={() => setIndict((d) => ({ ...d, sel: null }))} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.soft, borderRadius: 8 }} className="px-3 py-2 text-xs">Not this one</button>
            </div>
          </div>
        )}
        {rankOrder.filter((r) => groups[r] && groups[r].length).map((r) => (
          <div key={r}>
            <Lbl c={r === "Kage" ? T.blood : T.dim}>{r} {"·"} {vName2(indict.vid)}</Lbl>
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

export function courtModal(game) {
  const { modal, V, c, setModal, daimyoAct, courtAct, pw } = game;
  return (modal === "court" && (() => {
    const land = V ? V.land : c.land;
    const ct = c.court || { favor: 0, post: null };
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
                <div style={{ color: (ds.unrest || 20) > 65 ? T.bad : (ds.unrest || 20) > 40 ? T.gold : T.good, fontSize: 12, fontWeight: 800 }}>Unrest {ds.unrest || 20}</div>
                <div style={{ color: T.dim, fontSize: 12 }}>tax {["none", "raised", "heavy", "crushing"][ds.tax || 0]}{ds.army ? " · " + ds.army * 1200 + " samurai" : ""}</div>
              </div>
            </div>
            <div style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mt-2">
              You pay for every hidden village in this country, and no Kage can take the seat without your signature. No other person in the country has so much influence.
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
    void dm; void pw; return <Court game={game} land={land} />;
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
      { id: "beast", n: "A beast accord", d: "Every village says who its hosts are, and tells the others when one of them is moved. None of them wants to be the first one." },
    ];
    const seats = clanMode
      ? liveClans(c).filter((x) => x !== c.clan).map((x) => ({ key: x, name: "the " + x + " clan", note: "Led by " + headOf(c, x) }))
      : VILLAGES.filter((v) => v.id !== c.village && there(c, v.id) && c.kages[v.id] && !c.destroyed.includes(v.name)).map((v) => ({ key: v.id, name: v.name, note: ledBy(c, v) }));
    const ag = AGENDAS.find((a) => a.id === summitAgenda) || AGENDAS[0];
    const host = c.founded ? c.founded.name : clanMode ? "the " + c.clan + " clan" : V.name;
    return (
      <Modal wide title={clanMode ? "CALL THE CLANS" : "THE KAGE SUMMIT"} accent={T.gold} onClose={() => setModal(null)}>
        <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-3">
          {host} is the host. Whatever is signed here counts until somebody breaks it.
        </p>
        <Lbl c={T.gold}>The Agenda</Lbl>
        {AGENDAS.map((a) => (
          <button key={a.id} onClick={() => setSummitAgenda(a.id)}
            style={{ background: summitAgenda === a.id ? T.gold + "22" : T.panel, border: "1px solid " + (summitAgenda === a.id ? T.gold : T.line), borderRadius: 8 }}
            className="w-full text-left px-3 py-2 mb-1.5">
            <div className="text-sm font-semibold" style={{ color: summitAgenda === a.id ? T.gold : T.soft }}>{a.n}{a.cost ? " \u00b7 " + money(a.cost) : ""}</div>
            <div style={{ color: T.dim, fontSize: 12, lineHeight: 1.3 }}>{a.d}</div>
          </button>
        ))}
        <Lbl c={T.gold}>Present</Lbl>
        {seats.length === 0 && <div style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }}>There is nobody left to invite.</div>}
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
            <div style={{ fontSize: 14.5, lineHeight: 1.45 }} className="mb-2">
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
