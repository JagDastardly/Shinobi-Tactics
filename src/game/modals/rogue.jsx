/* modals/rogue */
import React from "react";
import { SERIF, T } from "../core/theme.js";
import { BEASTS } from "../data/villages.js";
import { NAMED, eraOf } from "../data/shinobi.js";
import { AH } from "../world/calendar.js";
import { AKA_FACTIONS, AKA_HOME, akaLeader, akaMembers } from "../world/organisations.js";
import { joinList } from "../war/greatwars.js";
import { money } from "../core/helpers.js";
import { tailsWord, vNameOf } from "../powers/eyes.js";
import { MADARA_BEATS, madaraNext } from "../story/madara.js";
import { AKATSUKI_ERAS, AKATSUKI_JOBS, canJoinAkatsuki } from "../powers/arts.js";
import { akPartnerUp } from "../adventure/strikes.js";
import { glass } from "../ui/art.jsx";
import { Modal, Row } from "../ui/pieces.jsx";
import { grade } from "../core/grades.js";

export function madaraModal(game) {
  const { modal, c, setModal, commit, bt, madaraSleep } = game;
  return (modal === "madara" && c.madara && (
    <Modal title="THE MOON'S EYE PLAN" accent={T.blood} onClose={() => setModal(null)}>
      <p style={{ color: T.dim, fontFamily: SERIF }} className="text-sm mb-3">The life of Madara Uchiha, chapter by chapter. Each one opens on its year; the fights wait for you.</p>
      {(() => {
        const nb = madaraNext(c);
        return (
          <>
            {nb && nb.fight && nb.y <= c.year && <Row label={nb.n} sub={typeof nb.story === "function" ? nb.story(c) : nb.story} right="Fight" onClick={() => { setModal(null); commit((c2) => { c2.scene = { beat: nb.id, y: c2.year }; }); }} disabled={!!bt} tone={T.blood} />}
            {nb && c.madara.phase === "cave" && nb.y > c.year && <Row label="Sleep beside the statue" sub={"Let the years go by in the cave until " + AH(nb.y) + ": " + nb.n + ". The world above goes on without you."} right={"\u2192 " + AH(nb.y)} onClick={madaraSleep} tone={T.epic} />}
            {[1, 2].map((part) => (
              <div key={part} className="mt-3">
                <div style={{ color: T.blood, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mb-1">{part === 1 ? "THE FIRST LIFE" : "THE SECOND LIFE"}</div>
                {MADARA_BEATS.filter((x) => x.part === part).map((x) => {
                  const dn = c.madara.done[x.id];
                  const cur = nb && nb.id === x.id;
                  return (
                    <div key={x.id} className="flex justify-between gap-2 py-1 md-row" data-done={dn ? "1" : "0"} style={{ borderTop: "1px solid " + T.line, fontSize: 12, opacity: dn || cur ? 1 : 0.55 }}>
                      <span style={{ color: cur ? T.blood : T.text }} className={cur ? "font-bold" : ""}>{dn > 0 ? "\u2713 " : dn === -1 ? "\u2013 " : cur ? "\u25B8 " : ""}{x.n}</span>
                      <span style={{ color: T.dim }}>{dn > 0 ? AH(dn) + (c.madara.picks[x.id] === "won" ? " \u00b7 won" : c.madara.picks[x.id] === "lost" ? " \u00b7 lost" : "") : dn === -1 ? "never came" : AH(x.y)}</span>
                    </div>
                  );
                })}
              </div>
            ))}
            {c.madara.died && <div style={{ color: T.dim, fontSize: 12 }} className="mt-3">Died in {AH(c.madara.died.y)} at {c.madara.died.age}: {c.madara.died.cause}.</div>}
          </>
        );
      })()}
    </Modal>
  ));
}

export function akatsukiModal(game) {
  const { modal, c, setModal, pw, akatsukiAct, akaPol, setStrikeSel } = game;
  return (modal === "akatsuki" && (() => {
    const ak = c.akatsuki;
    if (!ak) {
      const eligible = canJoinAkatsuki(c);
      return (
        <Modal wide title="THE ORGANISATION" accent={T.blood} onClose={() => setModal(null)}>
          <p style={{ color: T.soft, fontFamily: SERIF }} className="text-sm mb-3">
            Ten rings, ten fingers, and a list of people no village will admit it cannot catch. They do not advertise and they do not interview. They watch the Bingo Book and then somebody is standing in your room.
          </p>
          <div style={{ ...glass(T.blood) }} className="p-3.5 mb-3">
            <div style={{ color: T.blood, fontSize: 12, letterSpacing: ".22em" }} className="font-bold mb-2">WHAT THEY LOOK FOR</div>
            <div style={{ color: T.dim, fontSize: 12, lineHeight: 1.7 }}>
              No village: <b style={{ color: c.rogue ? T.good: T.bad }}>{c.rogue ? "you have none": "you still have one"}</b><br />
              Infamy of 45: <b style={{ color: c.infamy >= 45 ? T.good: T.bad }}>{c.infamy}</b><br />
              Power of A: <b style={{ color: pw >= 62 ? T.good: T.bad }}>{grade(pw)}</b><br />
              An age they are operating in: <b style={{ color: AKATSUKI_ERAS.includes(c.era) ? T.good: T.bad }}>{eraOf(c).n}</b>
            </div>
          </div>
          <Row label="Put yourself where they will see you" sub={eligible ? "Do enough that they come to you. Somebody will be standing in your room within the year." : "They are not looking at you yet."} right={eligible ? "Join" : "Locked"} onClick={() => akatsukiAct("join")} disabled={!eligible || c.actions < 1} tone={eligible ? T.blood : null} />
          {c.exAkatsuki && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mt-3">You wore the ring {c.exAkatsuki.ring} until {AH(c.exAkatsuki.left)}. They have not come for you yet.</div>}
        </Modal>
      );
    }
    return (
      <Modal wide title={"THE RING " + ak.ring.toUpperCase()} accent={T.blood} onClose={() => setModal(null)}>
        <div style={{ ...glass(T.blood) }} className="p-4 mb-3">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div>
              <div style={{ fontFamily: SERIF, fontSize: 22, lineHeight: 1 }} className="font-bold">{ak.ring} · the {ak.ringName}</div>
              <div style={{ color: T.dim, fontSize: 12, marginTop: 4 }}>
                Sworn {AH(ak.since)} · partnered with <b style={{ color: T.soft }}>{ak.partner}</b> · {ak.jobs || 0} jobs
              </div>
            </div>
            <div className="text-right">
              <div style={{ color: T.blood, fontSize: 12, letterSpacing: ".2em", fontWeight: 800 }}>BINGO {c.bingo || "B"}</div>
              <div style={{ color: T.dim, fontSize: 12 }}>infamy {c.infamy}</div>
              {c.bounty ? <div style={{ color: T.gold, fontSize: 12 }} className="font-bold sl-bounty">bounty {money(c.bounty)}</div> : null}
            </div>
          </div>
          <div style={{ borderTop: "1px solid rgba(255,255,255,.08)", marginTop: 10, paddingTop: 10 }}>
            <div className="flex justify-between items-baseline mb-1.5">
              <div style={{ color: T.epic, fontSize: 12, letterSpacing: ".22em" }} className="font-bold">THE COLLECTION</div>
              <div style={{ color: T.dim, fontSize: 12 }}>{(c.world && c.world.akTaken ? c.world.akTaken.length : 0)} of 9 sealed</div>
            </div>
            <div className="flex gap-1">
              {BEASTS.map((bb) => {
                const got = c.world && c.world.akTaken && c.world.akTaken.includes(bb.id);
                const yours = (ak.taken || []).some((t) => t.startsWith(bb.tails + "-"));
                return (
                  <div key={bb.id} title={bb.tails + "-Tails"} style={{ flex: 1, textAlign: "center", padding: "4px 0", borderRadius: 6, fontSize: 12, fontWeight: 800,
                    background: yours ? T.epic + "44" : got ? T.epic + "1c" : "rgba(255,255,255,.03)",
                    border: "1px solid " + (yours ? T.epic : got ? T.epic + "44" : "rgba(255,255,255,.07)"),
                    color: got || yours ? T.text : T.dim }}>{bb.tails}</div>
                );
              })}
            </div>
            <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12, marginTop: 6 }}>
              {(c.world && c.world.akTaken ? c.world.akTaken.length : 0) >= 9
                ? "All nine. The statue has its eyes open and nobody involved is telling you what happens next."
                : "Nine of them, and the statue in the cave has a hole for each. " + ((ak.taken || []).length ? "You brought in " + joinList(BEASTS.filter((bb) => (ak.taken || []).some((t) => t.startsWith(bb.tails + "-"))).map((bb) => "the " + tailsWord(bb.tails) + " of " + vNameOf(bb.v))) + "." : "You have not brought one in yet.")}
            </div>
          </div>
          {(ak.brought || []).length > 0 && <div style={{ color: T.dim, fontSize: 12, marginTop: 3 }}>Brought in: {joinList(ak.brought)}</div>}
        </div>
        {(() => {
          const ld = akaLeader(c);
          const mem = akaMembers(c);
          return (
            <div style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: 12 }} className="p-3.5 mb-3">
              <div style={{ color: T.blood, fontSize: 12, letterSpacing: ".22em" }} className="font-bold mb-1">INSIDE THE ORGANISATION</div>
              <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }}>
                Led by <b>{ak.leads ? "you" : ld.name}</b>{!ak.leads && ld.id === "pain" && mem.includes("obito") ? ", or so everybody is told. There is a man in a mask who stands a little behind him, and never quite in the light" : ""}.
                {" "}Your faction: <b>{ak.faction ? AKA_FACTIONS[ak.faction].n : "none"}</b>.
              </div>
              {!ak.leads && mem.length > 0 && (
                <div className="grid gap-1.5 mt-2" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))" }}>
                  {mem.map((id) => {
                    const t = (ak.trust || {})[id] == null ? 50 : ak.trust[id];
                    const col = t >= 60 ? T.good : t >= 35 ? T.soft : T.blood;
                    return (
                      <div key={id} style={{ fontSize: 12 }}>
                        <div className="flex justify-between"><span style={{ color: T.text }}>{NAMED[id].name}</span><span style={{ color: col }}>{t >= 60 ? "trusts you" : t >= 35 ? "wary" : "wants you gone"}</span></div>
                        <div style={{ height: 3, background: "rgba(0,0,0,.5)", borderRadius: 99, marginTop: 3 }}><div style={{ width: t + "%", height: "100%", background: col, borderRadius: 99 }} /></div>
                        <div style={{ color: T.dim, fontSize: 12 }}>{AKA_HOME[id] ? AKA_FACTIONS[AKA_HOME[id]].n : "keeps their own counsel"}</div>
                      </div>
                    );
                  })}
                </div>
              )}
              {ak.offer && NAMED[ak.offer.from] && (
                <div className="mt-3">
                  <div style={{ color: T.gold, fontSize: 12, letterSpacing: ".18em" }} className="font-bold">AN OFFER</div>
                  <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }} className="mb-1">{NAMED[ak.offer.from].name} wants you in {AKA_FACTIONS[ak.offer.fac].n}. {AKA_FACTIONS[ak.offer.fac].d}</div>
                  <Row label="Accept" sub="The village will know that you did." right="Accept" onClick={() => akaPol("accept")} />
                  <Row label="Turn it down" sub="They will remember that too." right="Refuse" onClick={() => akaPol("refuse")} />
                </div>
              )}
              {ak.order && (
                <div className="mt-3">
                  <div style={{ color: T.blood, fontSize: 12, letterSpacing: ".18em" }} className="font-bold">{(NAMED[ak.order.by] ? NAMED[ak.order.by].name : ld.name).toUpperCase()} HAS ORDERED YOUR ELIMINATION</div>
                  <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }} className="mb-1">{NAMED[ak.order.sent] ? NAMED[ak.order.sent].name + " is the one they are sending." : "Somebody is being sent."}</div>
                  <Row label="Plead your case" sub="Intellect decides it." right="Plead" onClick={() => akaPol("plead")} disabled={c.actions < 1} />
                  <Row label="Face whoever they send" sub="Win and the order is withdrawn. Lose and they take the ring off your hand." right="Fight" onClick={() => akaPol("fight")} disabled={c.actions < 1} tone={T.blood} />
                  <Row label="Strike first, at the leader" sub="Walk into the cave and end it. Win, and the Akatsuki is yours." right="Strike" onClick={() => akaPol("strike")} disabled={c.actions < 1} tone={T.blood} />
                  <Row label="Run" sub="Take the ring off and go. Now." right="Run" onClick={() => akaPol("run")} disabled={c.actions < 1} />
                </div>
              )}
              {ak.leads && (
                <div className="mt-3">
                  <div style={{ color: T.blood, fontSize: 12, letterSpacing: ".18em" }} className="font-bold">WHAT THE AKATSUKI IS FOR, NOW THAT YOU SAY SO</div>
                  {[["beasts", "The nine beasts", "What it was always for."], ["sell", "Sell to the villages", "Openly, for money, and let them hate needing it."], ["war", "War on the villages", "No more pretending to be a business."], ["disband", "Disband it", "Melt the rings down. Let them all go."]].map(([k2, n2, d2]) => (
                    <Row key={k2} label={n2} sub={d2} right={ak.aim === k2 ? "Current" : "Decide"} onClick={() => akaPol("aim:" + k2)} disabled={ak.aim === k2} tone={k2 === "disband" ? T.blood : null} />
                  ))}
                </div>
              )}
            </div>
          );
        })()}
        {c.hit && !c.hit.done && c.hit.stages[c.hit.i] && <Row label={"Continue: " + c.hit.label} sub={"Fight " + (c.hit.i + 1) + " of " + c.hit.stages.length + ": " + c.hit.stages[c.hit.i].n} right="Go" onClick={() => setModal("hit")} tone={T.blood} />}
        <Row label="Strike at someone" sub={"A named shinobi, a shinobi and their people, a fighting group or a village. " + (akPartnerUp(c) ? ak.partner + " can come with you, and every" : "Every") + " one counts as a job."} right="Choose" onClick={() => { setStrikeSel(null); setModal("strike"); }} tone={T.blood} />
        {AKATSUKI_JOBS.map((j) => (
          <Row key={j.id} label={j.n} sub={j.d}
            right={j.pay[1] ? money(j.pay[0]) + "+" : "+" + j.inf + " infamy"}
            onClick={() => akatsukiAct(j.id)} disabled={c.actions < 1}
            tone={j.id === "hunt" ? T.blood : null} />
        ))}
        <div style={{ color: T.dim, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mt-4 mb-2">THE WAY OUT</div>
        <Row label="Take the ring off" sub="Nobody leaves. Your partner is the one they will send." right="Power check" onClick={() => akatsukiAct("leave")} disabled={c.actions < 1} tone={T.blood} />
      </Modal>
    );
  })());
}
