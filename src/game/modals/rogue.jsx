/* modals/rogue */
import { wearIt } from "../systems/ownOrg.js";
import { UNIFORMS } from "../data/uniforms.js";
import { lookOfLife } from "../ui/figures.js";
import { Figure } from "../ui/look.jsx";
import { Mug } from "./person.jsx";
import React from "react";
import { SERIF, T } from "../core/theme.js";
import { BEASTS, tailed } from "../data/villages.js";
import { NAMED } from "../data/shinobi.js";
import { AH } from "../world/calendar.js";
import { akaHome, akaInside, akaName, AKA_FACTIONS, akaLeader, akaMembers } from "../world/organizations.js";
import { joinList } from "../war/greatwars.js";
import { money } from "../core/helpers.js";
import { vNameOf } from "../powers/eyes.js";
import { MADARA_BEATS, madaraNext } from "../story/madara.js";
import { AKATSUKI_JOBS, akaIsThere, canJoinAkatsuki, kuGone, ringsFree } from "../powers/arts.js";
import { akPartnerUp } from "../adventure/strikes.js";
import { glass } from "../ui/art.jsx";
import { Modal, Row, Lbl } from "../ui/pieces.jsx";
import { grade } from "../core/grades.js";

export function madaraModal(game) {
  const { modal, c, setModal, commit, bt, madaraSleep } = game;
  return (modal === "madara" && c.madara && (
    <Modal title="THE MOON'S EYE PLAN" accent={T.blood} onClose={() => setModal(null)}>
      <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-3">The life of Madara Uchiha, chapter by chapter. Each one opens on its year; the fights wait for you.</p>
      {(() => {
        const nb = madaraNext(c);
        return (
          <>
            {nb && nb.fight && nb.y <= c.year && <Row label={nb.n} sub={typeof nb.story === "function" ? nb.story(c) : nb.story} right="Fight" onClick={() => { setModal(null); commit((c2) => { c2.scene = { beat: nb.id, y: c2.year }; }); }} disabled={!!bt} tone={T.blood} />}
            {nb && c.madara.phase === "cave" && nb.y > c.year && <Row label="Sleep beside the statue" sub={"Let the years go by in the cave until " + AH(nb.y) + ": " + nb.n + ". The world goes on without you in that time."} right={"\u2192 " + AH(nb.y)} onClick={madaraSleep} tone={T.epic} />}
            {[1, 2].map((part) => (
              <div key={part} className="mt-3">
                <Lbl c={T.blood}>{part === 1 ? "The First Life" : "The Second Life"}</Lbl>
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
      const eligible = canJoinAkatsuki(c), open = ringsFree(c), X = c.exAkatsuki, yes = (ok, t) => <b style={{ color: ok ? T.good : T.bad }}>{t}</b>;
      return (
        <Modal wide title="THE AKATSUKI" accent={T.blood} onClose={() => setModal(null)}>
          <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-3">
            {akaIsThere(c) ? "Ten missing-nin no village has been able to catch. Each of them wears a ring and works together with a partner. You cannot ask to join them. They read the Bingo Book, and one of them comes to you if they are interested in you." : c.year < 985 ? "There is no such group yet." : "The Akatsuki do not exist anymore. The last of them died in the war."}
          </p>
          {akaIsThere(c) && <div style={{ ...glass(T.blood) }} className="p-3.5 mb-3">
            <div style={{ color: T.blood, fontSize: 12 }} className="font-bold mb-2">What They Look for</div>
            <div style={{ color: T.dim, fontSize: 13, lineHeight: 1.7 }}>
              No village: {yes(c.rogue, c.rogue ? "you have none" : "you still have one")}<br />
              Infamy, 45 or more: {yes(c.infamy >= 45, c.infamy)}<br />
              Power, A or more: {yes(pw >= 60, grade(pw))}<br />
              A ring that nobody wears: {yes(open.length > 0, open.length ? joinList(open.map((x) => x.ring)) : "none at the moment")}
              {kuGone(c) && <><br />Orochimaru took the ring Ku with him when he left them in 991. Whoever takes it from him can wear it.</>}
            </div>
          </div>}
          {akaIsThere(c) && <Row label="Put yourself where they will see you" sub={eligible ? "You do something that they hear about, and one of them comes to you. You can still say no." : "This is possible as soon as everything in the list above is green."} right={eligible ? "1 action" : "Not yet"} onClick={() => akatsukiAct("join")} disabled={!eligible || c.actions < 1} tone={eligible ? T.blood : null} />}
          {X && <div style={{ color: T.soft, fontSize: 13.5, lineHeight: 1.45 }} className="mt-3">You wore the ring {X.ring} until {AH(X.left)}. {X.came ? "They came for you in " + X.came + "." : "They are looking for you."}</div>}
        </Modal>
      );
    }
    return (
      <Modal wide title={"THE RING " + ak.ring.toUpperCase()} accent={T.blood} onClose={() => setModal(null)}>
        <div style={{ ...glass(T.blood) }} className="p-4 mb-3">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <Figure look={lookOfLife(c)} w={104} h={172} still /><div style={{ flex: 1 }}><Mug c={c} n={ak.partner} h={{ id: ak.partnerId, rogue: 1 }} size={58} />
              <div style={{ fontFamily: SERIF, fontSize: 22, lineHeight: 1 }} className="font-bold">{ak.ring} · the {ak.ringName}</div>
              <div style={{ color: T.dim, fontSize: 12, marginTop: 4 }}>
                Since {AH(ak.since)} · {ak.jobs || 0} {ak.jobs === 1 ? "job" : "jobs"}{ak.funds ? " · " + money(ak.funds) + " for the organization" : ""} · your partner is <b style={{ color: T.soft }}>{ak.partner}</b>
              </div>
              <p style={{ color: T.soft, fontSize: 14, lineHeight: 1.45, margin: "8px 0" }}>{UNIFORMS.akatsuki.d}</p>
              <button type="button" className="ch-b" data-do="wear-aka" onClick={() => game.commit((x) => wearIt(x))} style={{ background: ak.wear ? T.blood + "2e" : T.panel, border: "1px solid " + (ak.wear ? T.blood : T.line), color: T.text }}>{ak.wear ? "✓ You wear the cloak" : "Wear the cloak"}</button>
            </div>
            <div className="text-right">
              <div style={{ color: T.blood, fontSize: 12, fontWeight: 800 }}>Bingo {c.bingo || "B"}</div>
              <div style={{ color: T.dim, fontSize: 12 }}>infamy {c.infamy}</div>
              {c.bounty ? <div style={{ color: T.gold, fontSize: 12 }} className="font-bold sl-bounty">bounty {money(c.bounty)}</div> : null}
            </div>
          </div>
          <div style={{ borderTop: "1px solid rgba(255,255,255,.08)", marginTop: 10, paddingTop: 10 }}>
            <div className="flex justify-between items-baseline mb-1.5">
              <div style={{ color: T.epic, fontSize: 12 }} className="font-bold">The Collection</div>
              <div style={{ color: T.dim, fontSize: 12 }}>{(c.world && c.world.akTaken ? c.world.akTaken.length : 0)} of 9 sealed</div>
            </div>
            <div className="flex gap-1">
              {BEASTS.map((bb) => {
                const got = c.world && c.world.akTaken && c.world.akTaken.includes(bb.id);
                const yours = (ak.taken || []).some((t) => t.startsWith(bb.tails + "-"));
                return (
                  <div key={bb.id} title={tailed(bb.tails) + ""} style={{ flex: 1, textAlign: "center", padding: "4px 0", borderRadius: 6, fontSize: 12, fontWeight: 800,
                    background: yours ? T.epic + "44" : got ? T.epic + "1c" : "rgba(255,255,255,.03)",
                    border: "1px solid " + (yours ? T.epic : got ? T.epic + "44" : "rgba(255,255,255,.07)"),
                    color: got || yours ? T.text : T.dim }}>{bb.tails}</div>
                );
              })}
            </div>
            <div style={{ color: T.dim, fontSize: 14, marginTop: 6, lineHeight: 1.45 }}>
              {(c.world && c.world.akTaken ? c.world.akTaken.length : 0) >= 9
                ? "All nine are sealed. The statue has opened its eyes, and the others do not tell you what happens next."
                : "There are nine of them, and all of them are to be sealed into the statue in the cave. " + ((ak.taken || []).length ? "You brought in " + joinList(BEASTS.filter((bb) => (ak.taken || []).some((t) => t.startsWith(bb.tails + "-"))).map((bb) => "the " + tailed(bb.tails) + " of " + vNameOf(bb.v))) + "." : "You have not brought one in yet.")}
            </div>
          </div>
          {(ak.brought || []).length > 0 && <div style={{ color: T.dim, fontSize: 12, marginTop: 3 }}>Brought in: {joinList(ak.brought)}</div>}
        </div>
        {(() => {
          const ld = akaLeader(c);
          const mem = akaMembers(c);
          return (
            <div style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: "var(--rad, 12px)" }} className="p-3.5 mb-3">
              <div style={{ color: T.blood, fontSize: 12 }} className="font-bold mb-1">Inside the Organization</div>
              <div style={{ color: T.soft, fontSize: 14, lineHeight: 1.45 }}>
                Led by <b>{ak.leads ? "you" : ld.name}</b>{!ak.leads && ld.id === "pain" && mem.includes("obito") && akaInside(c) ? ". There is also a man in a mask who tells him what to do, and hardly anybody knows about it" : ""}.
                {" "}Your faction: <b>{ak.faction ? AKA_FACTIONS[ak.faction].n : "none"}</b>.
              </div>
              {!ak.leads && mem.length > 0 && (
                <div className="grid gap-1.5 mt-2" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))" }}>
                  {mem.map((id) => {
                    const t = (ak.trust || {})[id] == null ? 50 : ak.trust[id];
                    const col = t >= 60 ? T.good : t >= 35 ? T.soft : T.blood;
                    return (
                      <div key={id} className="pg-who" style={{ fontSize: 12, gap: 8 }}><Mug c={c} n={NAMED[id].name} h={{ id }} size={40} /><div>
                        <div className="flex justify-between"><span style={{ color: T.text }}>{akaName(c, id)}</span><span style={{ color: col }}>{t >= 60 ? "trusts you" : t >= 35 ? "wary" : "wants you gone"}</span></div>
                        <div style={{ height: 3, background: "rgba(0,0,0,.5)", borderRadius: 99, marginTop: 3 }}><div style={{ width: t + "%", height: "100%", background: col, borderRadius: 99 }} /></div>
                        <div style={{ color: T.dim, fontSize: 12 }}>{akaHome(c, id) ? AKA_FACTIONS[akaHome(c, id)].n : "Belongs to no group"}</div>
                      </div></div>
                    );
                  })}
                </div>
              )}
              {ak.offer && NAMED[ak.offer.from] && (
                <div className="mt-3">
                  <div style={{ color: T.gold, fontSize: 12 }} className="font-bold">An Offer</div>
                  <div style={{ color: T.soft, fontSize: 14, lineHeight: 1.45 }} className="mb-1">{akaName(c, ak.offer.from)} wants you in {AKA_FACTIONS[ak.offer.fac].n}. {AKA_FACTIONS[ak.offer.fac].d}</div>
                  <Row label="Accept" sub="The village will know that you have accepted." right="Accept" onClick={() => akaPol("accept")} />
                  <Row label="Turn it down" sub="They will hold it against you." right="Refuse" onClick={() => akaPol("refuse")} />
                </div>
              )}
              {ak.order && (
                <div className="mt-3">
                  <div style={{ color: T.blood, fontSize: 12 }} className="font-bold">{(NAMED[ak.order.by] ? akaName(c, ak.order.by) : ld.name)} Has Ordered Your Death</div>
                  <div style={{ color: T.soft, fontSize: 14, lineHeight: 1.45 }} className="mb-1">{NAMED[ak.order.sent] ? akaName(c, ak.order.sent) + " is the one they are sending." : "Somebody is being sent."}</div>
                  <Row label="Plead your case" sub="Intellect decides it." right="Plead" onClick={() => akaPol("plead")} disabled={c.actions < 1} />
                  <Row label="Face whoever they send" sub="If you win, they leave you alone. If you lose, they take your ring." right="Fight" onClick={() => akaPol("fight")} disabled={c.actions < 1} tone={T.blood} />
                  <Row label="Strike first, at the leader" sub="You attack the leader in the cave. If you win, you lead the Akatsuki." right="Strike" onClick={() => akaPol("strike")} disabled={c.actions < 1} tone={T.blood} />
                  <Row label="Run" sub="You leave the ring behind and flee at once." right="Run" onClick={() => akaPol("run")} disabled={c.actions < 1} />
                </div>
              )}
              {ak.leads && (
                <div className="mt-3">
                  <div style={{ color: T.blood, fontSize: 12 }} className="font-bold">What the Akatsuki Do Now</div>
                  {[["beasts", "The nine beasts", "You collect all nine tailed beasts, as it was planned."], ["sell", "Sell to the villages", "You fight for any village that pays you."], ["war", "War on the villages", "You attack the villages openly."], ["disband", "Disband it", "You melt the rings down, and everybody may go."]].map(([k2, n2, d2]) => (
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
        <Lbl>The Way Out</Lbl>
        <Row label="Take the ring off" sub="They do not let anybody leave. They will send your partner after you." right="Power check" onClick={() => akatsukiAct("leave")} disabled={c.actions < 1} tone={T.blood} />
      </Modal>
    );
  })());
}
