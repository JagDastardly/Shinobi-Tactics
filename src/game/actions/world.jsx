/* actions/world */
import { FEUD_ACTS, feudAct, feudFight } from "../systems/feud.js";
import React from "react";
import { SERIF, T } from "../core/theme.js";
import { NAMED, eraOf, freshName } from "../data/shinobi.js";
import { isDead } from "../world/named.js";
import { chron, crisisBack, relOf } from "../world/chronicle.js";
import { CAREERS, careerWork, closeCase, investigate, retireLife, treatInjury } from "../life/wholelife.js";
import { RUMOUR_STATUS, agendaExpose, agendaWatch, caseBoard, disasterRelief, movementBack, secretDig,
  secretPublish, vendettaEnd } from "../world/consequences.js";
import { placeVisit } from "../world/memory.js";
import { ASSETS, DOCTRINES_WAR, PRIORITIES, councilDecide, crisisDecide, fieldAct, incidentDecide, occDecide,
  opStart, peaceTable, roomFix, roomRole, routeAct, useAsset, warAftermath, warMonth, warRole } from "../war/warroom.js";
import { TEMPER_LINE, planAct, planTraj } from "../world/minds.js";
import { instReform, succBack, vacuumSteady } from "../world/institutions.js";
import { SOFT_KINDS, civilSide, distOf, softPower } from "../world/legacy.js";
import { PRISONER_KIND, PRISONER_VAL, prisonerAct, prisonerWhose } from "../clans/clanwar.js";
import { cap } from "../world/kagelines.js";
import { joinList, liveFoes } from "../war/greatwars.js";
import { P, cl, money, roll } from "../core/helpers.js";
import { ON } from "../ui/art.jsx";
import { Row } from "../ui/pieces.jsx";
import { act as doAffair, fightOf } from "../systems/affairs.js";

export function lifeUi(game, kind, a, b2) {
  const { lifeUi, commit, spend } = game;
  commit((c2, L) => {
    if (kind === "treat") { spend(c2); treatInjury(c2, L, a, b2); }
    else if (kind === "career") { const Cd = CAREERS.find((x) => x.id === a); if (!Cd || !Cd.need(c2)) return; spend(c2); c2.career = { id: a, xp: 0, since: c2.year }; P(L, "You took up work as " + (/^[aeiou]/i.test(Cd.n) ? "an " : "a ") + Cd.n.toLowerCase() + ". " + Cd.d, "e"); chron(c2, { cat: "villages", line: c2.name, txt: c2.name + " takes up work as " + Cd.n.toLowerCase() + "." }); }
    else if (kind === "work") { spend(c2); careerWork(c2, L); }
    else if (kind === "quit") { if (c2.career) P(L, "You put that work down. The people who relied on it found somebody else, eventually.", "n"); c2.career = null; }
    else if (kind === "retire") { spend(c2); retireLife(c2, L, a); }
    else if (kind === "investigate") { spend(c2); investigate(c2, L, a); }
    else if (kind === "close") { spend(c2); closeCase(c2, L, a, b2.how, b2.guess); }
  });
}

/* V11: every new thing you can do about the world */
/* 12.0: the world has agency, and so do you */
export function v12Act(game, kind, a, b2) {
  const { v12Act, commit, spend, endWar } = game;
  commit((c2, L) => {
    if (kind === "sim") { c2.simMode = a; return; }
    spend(c2);
    if (kind === "plan") planAct(c2, L, a, b2);
    else if (kind === "reform") instReform(c2, L, c2.village, a, b2);
    else if (kind === "back") succBack(c2, L, a, b2);
    else if (kind === "steady") vacuumSteady(c2, L, a);
    else if (kind === "civil") civilSide(c2, L, a, b2);
    else if (kind === "prisoner") { prisonerAct(c2, L, a, b2); if (c2.war && !liveFoes(c2.war).length) endWar(c2, L); }
  });
}

export function v11Act(game, kind, a, b2) {
  const { v11Act, commit, spend } = game;
  commit((c2, L) => {
    if (kind === "watch") { spend(c2); agendaWatch(c2, L, a); }
    else if (kind === "expose") { spend(c2); agendaExpose(c2, L, a); }
    else if (kind === "dig") { spend(c2); secretDig(c2, L, a); }
    else if (kind === "publish") { const sx = (c2.secrets || []).find((x) => x.id === a); spend(c2); secretPublish(c2, L, sx, false); }
    else if (kind === "movement") { spend(c2); movementBack(c2, L, a, b2); }
    else if (kind === "relief") { spend(c2); disasterRelief(c2, L, a, "help"); }
    else if (kind === "peace") { spend(c2); vendettaEnd(c2, L, a, "price", b2); }
    else if (kind === "visit") { spend(c2); placeVisit(c2, L, a); }
    else if (kind === "reopen") { const cs = (c2.cases || []).find((x) => x.id === a && x.cold); if (!cs) return; spend(c2); cs.cold = null; cs.reopened = c2.year; caseBoard(cs); P(L, "You took the file on " + cs.t.toLowerCase() + " back out of the basement.", "n"); investigate(c2, L, a); }
  });
}

/* a feud, from your side: systems/feud.js. The ones that are fights are fought */
export function feudDo(game, kind, fam) {
  const { c, commit, spend, setModal, startBattle } = game; const A = FEUD_ACTS[kind], v = (c.vendettas || []).find((x) => x.fam === fam && !x.ended); if (!v) return;
  if (kind === "ambush" || (A && A.fight)) { if (kind !== "ambush" && (A.no(c, v) || c.actions < 1)) return; const f = feudFight(c, fam, kind); if (!f) return; setModal(null); startBattle(f.key, { type: "feud", act: kind, fam }, 0, f.text, f.name ? { name: f.name, title: f.title } : { title: f.title }); return; }
  commit((x, L) => { if (feudAct(x, L, fam, kind) && A.time) spend(x, A.time); });
}

/* an affair, or a contested seat: systems/affairs.js */
export function affairDo(game, kind, id) {
  const { c, affair, commit, setModal, startBattle } = game; if (!affair) return;
  if (kind === "back") { commit((x, L) => { const was = x.dilemmaCtx; x.dilemmaCtx = { vid: affair.seat }; crisisBack(x, L, id); if (was) x.dilemmaCtx = was; else delete x.dilemmaCtx; if (x.dilemma === "crisis") { x.dilemma = null; } }); return; }
  if (kind === "fight") { const f = fightOf(c, affair.id, id); if (!f) return; setModal(null); startBattle(f.key, { type: "affair", id: affair.id, act: id }, 0, f.text, { name: f.name, title: f.title }); return; }
  commit((x, L) => { doAffair(x, L, affair.id, id); });
}

/* one place for every "take me there" in the game */
export function goTo(game, g) {
  const { goTo, setEventId, setModal, openIron, setHub, setLandsTab, setLandPick, openWarRoom, setAffair } = game;
  if (!g) return;
  if (g.affair != null || g.seat) { setAffair(g.seat ? { seat: g.seat } : { id: g.affair }); setModal("affair"); }
  else if (g.event != null) { setEventId(g.event); setModal("event"); }
  else if (g.iron) openIron();
  else if (g.hub) { setHub(g.hub); setModal("hub"); }
  else if (g.life) setModal(g.life === "cases" ? "cases" : g.life === "body" ? "body" : "path");
  else if (g.land) { setLandsTab("lands"); setLandPick(g.land); setModal("lands"); }
  else if (g.modal === "warroom") openWarRoom(g.tab);
  else if (g.modal) setModal(g.modal);
}

export function warRoomAct(game, kind, a, b2) {
  const { warRoomAct, commit, endWar } = game;
  commit((c2, L) => {
    const w = c2.war; const R = w && w.room; if (!R) return;
    const boss = warRole(c2) === "kage";
    if (kind === "advance") {
      roomFix(c2, R);
      if (R.council || R.incident || R.crisis) return;
      let cas = 0, th = 0, m = 0;
      for (let i = 0; i < a && c2.war && R.month < 12 && liveFoes(c2.war).length && !R.council && !R.incident && !R.crisis; i++) { const r = warMonth(c2, L, false); cas += r.cas; th += r.theirs; m += 1; }
      if (c2.war && !liveFoes(c2.war).length) endWar(c2, L);
      else if (c2.war && m) warAftermath(c2, L, m, cas, th);
    } else if (kind === "order" && boss) { if (R.fronts[a]) { R.fronts[a].order = b2; (R.ops || []).forEach((op) => { if (!op.done && op.key === a) op.manual = true; }); } }
    else if (kind === "assign" && boss) { const ar = R.armies.find((x) => x.id === a); if (ar) ar.front = b2; }
    else if (kind === "alloc" && boss) {
      const cur = R.alloc[a]; const nv = Math.max(0, Math.min(40, cur + b2)); const d = nv - cur; if (!d) return;
      R.alloc[a] = nv;
      let need = -d; const others = Object.keys(R.alloc).filter((k) => k !== a).sort((x, y) => (d > 0 ? R.alloc[y] - R.alloc[x] : R.alloc[x] - R.alloc[y]));
      for (const k of others) { if (!need) break; const room = d > 0 ? R.alloc[k] : 40 - R.alloc[k]; const take = Math.min(Math.abs(need), room); R.alloc[k] += need < 0 ? -take : take; need += need < 0 ? take : -take; }
    }
    else if (kind === "priority" && boss) { R.priority = a; P(L, a ? "National priority: " + PRIORITIES[a].n.toLowerCase() + ". " + PRIORITIES[a].d : "No national priority. The country goes on as it was.", "n"); }
    else if (kind === "doctrine" && boss) { R.doctrine = a; P(L, "The armies adopt " + DOCTRINES_WAR[a].n.toLowerCase() + " as doctrine.", "n"); }
    else if (kind === "op" && boss) opStart(c2, L, a);
    else if (kind === "asset") { const A = ASSETS.find((x) => x.id === a); if (A && (A.id !== "strike" || boss)) useAsset(c2, L, a, b2); }
    else if (kind === "spies") { R.spyMonth = R.month + "/" + c2.year; if (roll(80)) { R.intel = cl(R.intel + 12); P(L, "The agents came back. You know more about what is across the line than you did.", "g"); } else P(L, "One of the agents did not come back, and the others learned nothing worth the loss.", "b"); }
    else if (kind === "peace" && boss) { const ok = peaceTable(c2, L, a, b2 || []); if (ok && c2.war && !liveFoes(c2.war).length) endWar(c2, L); }
    else if (kind === "role") { if (R.part === R.month) return; roomRole(c2, L, a, b2); }
    else if (kind === "council" && boss) councilDecide(c2, L, a);
    else if (kind === "incident" && boss) incidentDecide(c2, L, a);
    else if (kind === "crisis" && boss) crisisDecide(c2, L, a);
    else if (kind === "occ" && boss) occDecide(c2, L, a, b2);
    else if (kind === "route" && boss) routeAct(c2, L, a, b2);
    else if (kind === "field" && boss) fieldAct(c2, L, a, b2);
    else if (kind === "roe" && boss) { roomFix(c2, R); R.roe[a] = !R.roe[a]; }
  });
}

/* WHY? — every number that moved can say what moved it */
export function whyEl(game, key, lines) {
  const { whyEl, whyOpen, setWhyOpen } = game;
  const open = whyOpen === key;
  return (
    <div className="sl-why" style={{ marginTop: 4 }}>
      <button onClick={(e) => { e.stopPropagation(); setWhyOpen(open ? null : key); }} style={{ color: T.gold, fontSize: 12, letterSpacing: ".16em", fontWeight: 800, border: "1px solid " + T.gold + "55", borderRadius: 4, padding: "0 6px", background: open ? T.gold + "18" : "transparent" }}>{open ? "WHY \u25B4" : "WHY?"}</button>
      {open && (
        <div style={{ borderLeft: "2px solid " + T.gold + "66", paddingLeft: 9, marginTop: 5 }}>
          {(lines || []).map((l, i) => <div key={i} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12, lineHeight: 1.4 }}>{i > 0 && lines.length > 2 ? "\u2192 " : ""}{l}</div>)}
        </div>
      )}
    </div>
  );
}

/* 12.0: the city a village became, drawn */
export function cityEl(game, vid) {
  const { cityEl, c, accent } = game;
  const ds = distOf(c, vid, true);
  const col = { old: "#c9b48a", clan: "#8fa3b8", memorial: T.blood, commercial: T.gold, refugee: "#a77fe0", gov: "#4a8fd6", burned: "#6b4b3a", rebuilt: "#63b97a", temple: "#e0c07a", academy: "#7fc4c0" };
  const n = ds.length; const W2 = 520, H2 = 300, cx = W2 / 2, cy = H2 / 2;
  return (
    <div className="sl-city">
      <svg viewBox={"0 0 " + W2 + " " + H2} style={{ width: "100%", maxHeight: 300, background: "rgba(0,0,0,.25)", borderRadius: 10, display: "block" }}>
        <ellipse cx={cx} cy={cy} rx="170" ry="100" fill="none" stroke="rgba(255,255,255,.08)" strokeDasharray="4 6" />
        {ds.map((d, i) => {
          const a = (i / Math.max(1, n)) * Math.PI * 2 - Math.PI / 2; const x = cx + Math.cos(a) * 170, y = cy + Math.sin(a) * 100;
          const lab = d.n.replace(/^The /, ""); const w = Math.min(160, 30 + lab.length * 7);
          return (
            <g key={d.k + i}>
              <line x1={cx} y1={cy} x2={x} y2={y} stroke="rgba(255,255,255,.12)" />
              <rect x={x - w / 2} y={y - 17} width={w} height="34" rx="8" fill={col[d.k] || accent} opacity=".22" stroke={col[d.k] || accent} />
              <text x={x} y={y - 2} textAnchor="middle" fill="#e8e4d8" fontSize="11.5" fontWeight="700">{lab}</text>
              <text x={x} y={y + 11} textAnchor="middle" fill="#a8a294" fontSize="9">since {d.y}{d.grew ? " · grew " + d.grew + "×" : ""}</text>
            </g>
          );
        })}
        <circle cx={cx} cy={cy} r="28" fill={accent} opacity=".3" stroke={accent} />
        <text x={cx} y={cy + 4} textAnchor="middle" fill="#fff" fontSize="10.5" fontWeight="800">THE TOWER</text>
      </svg>
      <div className="mt-1.5">
        {ds.map((d, i) => <div key={i} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12 }}><b style={{ color: col[d.k] || accent }}>{d.n}</b> <span style={{ color: T.dim, fontSize: 12 }}>{d.y}</span> {d.why}.{d.last ? " Lately: " + d.last + ".": ""}</div>)}
      </div>
    </div>
  );
}

/* 12.0.2: the people you hold, and what you can do with them */
export function prisonersEl(game) {
  const { prisonersEl, c, v12Act } = game;
  const ps = (c.prisoners || []).map((x, i) => ({ ...x, i })).filter((x) => !x.done);
  const past = (c.prisoners || []).filter((x) => x.done).slice(-4).reverse();
  if (!ps.length && !past.length) return null;
  const Btn = ({ on, dis, col, children }) => <button onClick={on} disabled={dis} style={{ color: dis ? T.dim : col || T.soft, fontSize: 12, border: "1px solid " + T.line, borderRadius: 6, padding: "2px 9px" }} className="font-semibold">{children}</button>;
  return (
    <div className="sl-prisoners mt-2">
      <div style={{ color: T.gold, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mb-1.5">YOUR PRISONERS</div>
      {ps.map((x) => {
        const foeNow = c.war && (c.war.foes || []).some((f) => !f.out && f.key === (x.clan || x.vid));
        const est = Math.round((PRISONER_VAL[x.kind] || 60000) / 1000) * 1000;
        const no = c.actions < 1;
        return (
          <div key={x.i} style={{ background: T.panel2, border: "1px solid " + T.gold + "44", borderRadius: 10 }} className="p-3 mb-2 sl-prisoner">
            <div className="flex justify-between items-baseline gap-2"><span style={{ fontFamily: SERIF, fontSize: 14 }} className="font-bold">{x.name}</span><span style={{ color: T.dim, fontSize: 12 }}>{x.title || PRISONER_KIND[x.kind]} {"\u00b7"} held since {x.y}</span></div>
            <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12 }}>{cap(prisonerWhose(x))} want them back.{x.kind === "head" ? " Their clan is led by somebody keeping the seat warm." : ""}{foeNow ? " While you hold them, their side's will to fight wears down every year." : ""}{x.tries ? " They have tried to get them out " + x.tries + " time" + (x.tries === 1 ? "" : "s") + "." : ""}</div>
            <div className="flex gap-1.5 flex-wrap mt-1.5">
              <Btn on={() => v12Act("prisoner", x.i, "ransom")} dis={no} col={T.gold}>Ransom (~{money(est)})</Btn>
              {foeNow && x.kind !== "fighter" && <Btn on={() => v12Act("prisoner", x.i, "exchange")} dis={no} col={T.good}>{x.kind === "head" ? "Trade them for peace" : "Offer them for peace"}</Btn>}
              <Btn on={() => v12Act("prisoner", x.i, "recruit")} dis={no}>Ask them to join you</Btn>
              <Btn on={() => v12Act("prisoner", x.i, "release")} dis={no}>Let them go</Btn>
              <Btn on={() => v12Act("prisoner", x.i, "execute")} dis={no} col={T.blood}>Execute</Btn>
            </div>
          </div>
        );
      })}
      {past.map((x, i) => <div key={"p" + i} style={{ color: T.dim, fontFamily: SERIF, fontSize: 12 }}>{x.name}: {x.fate}, {x.done}.</div>)}
    </div>
  );
}

/* 12.0: how far a village reaches without an army */
export function softEl(game, vid) {
  const { softEl, c, accent, whyEl } = game;
  const sp = softPower(c, vid, true);
  return (
    <div className="sl-soft">
      {SOFT_KINDS.map(([k, n]) => (
        <div key={k} className="flex items-center gap-2" style={{ marginBottom: 3 }}>
          <span style={{ color: k === sp.top ? T.gold : T.dim, fontSize: 12, minWidth: 96, letterSpacing: ".06em" }}>{n.toUpperCase()}</span>
          <div style={{ flex: 1, height: 5, background: "rgba(0,0,0,.45)", borderRadius: 99 }}><div style={{ width: sp.v[k] + "%", height: "100%", background: k === sp.top ? T.gold : accent, borderRadius: 99 }} /></div>
          <span style={{ color: T.soft, fontSize: 12, width: 24, textAlign: "right" }}>{sp.v[k]}</span>
        </div>
      ))}
      <div style={{ color: T.dim, fontSize: 12 }}>Overall {sp.total}. Strongest: {(SOFT_KINDS.find((x) => x[0] === sp.top) || [0, ""])[1].toLowerCase()}.</div>
      {whyEl("soft" + vid, SOFT_KINDS.map(([k, n]) => n + ": " + (sp.why[k] || []).join(", ") + "."))}
    </div>
  );
}

/* one file, four ways in: what is on record, how they have lived, what the
   Chronicle says about them, and what they might be hiding */
export function fileBody(game, f) {
  const { fileBody, setFileTab, fileTab, accent, c, v11Act } = game;
  const tabs = [["file", "File"], ["life", "Life" + (f.life && f.life.length ? " " + f.life.length : "")], ["memory", "Memory" + (f.memory && f.memory.length ? " " + f.memory.length : "")], ["record", "Record" + (f.record && f.record.length ? " " + f.record.length : "")], ["agenda", "Agenda"]].concat(f.plan ? [["plan", "Plan"]] : []);
  const RS = { confirmed: T.good, suspected: T.gold, classified: T.dim };
  const Ln = ({ k, v, i2 }) => (
    <div className="flex gap-2 py-1" style={{ borderTop: i2 ? "1px solid rgba(255,255,255,.04)" : "none" }}>
      <span style={{ color: T.dim, fontSize: 12, letterSpacing: ".08em", minWidth: 92, flexShrink: 0 }}>{String(k).toUpperCase()}</span>
      <span style={{ color: T.text, fontFamily: SERIF, fontSize: 12, lineHeight: 1.4 }}>{v}</span>
    </div>
  );
  return (
    <>
      <div className="flex gap-1 mb-2 flex-wrap">
        {tabs.map(([k2, n2]) => <button key={k2} onClick={() => setFileTab(k2)} style={{ background: fileTab === k2 ? accent : "transparent", color: fileTab === k2 ? ON() : T.dim, border: "1px solid " + (fileTab === k2 ? accent : T.line), borderRadius: 6, padding: "1px 9px", fontSize: 12, fontWeight: 700 }}>{n2}</button>)}
      </div>
      {fileTab === "file" && f.lines.map((l, i2) => <Ln key={i2} k={l.k} v={l.v} i2={i2} />)}
      {fileTab === "life" && (!(f.life || []).length ? <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12 }}>Nothing about their private life has reached anybody who writes things down.</div> : f.life.map((l, i2) => <Ln key={i2} k={l.k} v={l.v} i2={i2} />))}
      {fileTab === "memory" && (
        <>
          {!(f.memory || []).length && <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12 }}>They have no particular memory of you or your family. That can change in an afternoon.</div>}
          {(f.memory || []).map((m2, i2) => <div key={i2} className="flex gap-2 py-0.5"><span style={{ color: m2.w > 0 ? T.good : m2.w < 0 ? T.blood : T.dim, width: 12, flexShrink: 0 }}>{m2.w > 0 ? "+" : m2.w < 0 ? "−" : "·"}</span><span style={{ color: T.text, fontFamily: SERIF, fontSize: 12.5 }}>“{m2.t}.” <span style={{ color: T.dim, fontSize: 12 }}>{m2.y}{m2.by && m2.by !== c.name ? " · your " + (relOf(c, m2.by) || "family") : ""}</span></span></div>)}
          {f.grudge && !f.grudge.settled && <div style={{ color: T.blood, fontSize: 12, marginTop: 6 }} className="font-bold">GRUDGE {f.grudge.lvl}/10 · {f.grudge.age} years · forgiveness {f.grudge.forgive.toLowerCase()}</div>}
          {f.trust && <div style={{ color: f.trust.v >= 62 ? T.good : f.trust.v < 45 ? T.blood : T.soft, fontSize: 12, marginTop: 6 }} className="font-bold">TRUST {f.trust.v} · {f.trust.word.toUpperCase()}</div>}
          {f.decisions && f.decisions.list.length > 0 && (
            <>
              <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".18em", marginTop: 8 }} className="font-bold">DECISIONS · accepted {f.decisions.accepted} · rejected {f.decisions.rejected} · compromised {f.decisions.compromised}</div>
              {f.decisions.list.slice().reverse().slice(0, 8).map((d2, i2) => <div key={i2} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12 }}>{d2.y}: {d2.t}.</div>)}
            </>
          )}
        </>
      )}
      {fileTab === "record" && (
        <>
          {f.death && (
            <div className="mb-2 grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))" }}>
              {[["PEOPLE SAY", f.death.pub], ["OFFICIALLY", f.death.off], ["ACTUALLY", f.death.act], ["LATER", f.death.later || "Too soon to say."]].map(([h2, t2]) => <div key={h2}><div style={{ color: T.dim, fontSize: 12, letterSpacing: ".16em" }} className="font-bold">{h2}</div><div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12 }}>{t2}</div></div>)}
            </div>
          )}
          {!(f.record || []).length && <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12 }}>Nothing about them has happened during your life that the Chronicle would mention.</div>}
          {(f.record || []).map((x) => <div key={x.id} style={{ fontFamily: SERIF, fontSize: 12, color: T.soft }} className="mb-1"><span style={{ color: T.dim, fontSize: 12 }}>{x.y} AH</span> {x.txt}</div>)}
        </>
      )}
      {fileTab === "plan" && f.plan && (
        <div className="sl-file-plan">
          {[["Trying to", f.plan.t + " (" + f.plan.prog + "%, " + planTraj(f.plan) + ")"], ["Long-term", f.plan.long || "—"], ["Fear", f.plan.fear || "—"], ["Values", joinList(f.plan.v) + ", " + (TEMPER_LINE[f.plan.tm] || "")], ["Trusts", f.plan.trusts.length ? joinList(f.plan.trusts) : "nobody much"], ["Rival", f.plan.rival || "nobody in particular"], ["Legacy", f.plan.legacy || "Not decided yet"], ["Trust in you", f.trust ? f.trust.v + " · " + f.trust.word : "—"]].map(([k2, v2], i2) => <Ln key={k2} k={k2} v={v2} i2={i2} />)}
          {(f.plan.hist || []).slice().reverse().map((h2, i2) => <div key={i2} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12 }}><span style={{ color: T.dim, fontSize: 12 }}>{h2.y}</span> {h2.t}</div>)}
        </div>
      )}
      {fileTab === "agenda" && (
        f.agenda ? (
          <>
            <span style={{ color: RS[f.agenda.s] || T.dim, fontSize: 12, letterSpacing: ".2em", border: "1px solid " + (RS[f.agenda.s] || T.line), borderRadius: 3, padding: "1px 5px" }} className="font-bold">{(RUMOUR_STATUS[f.agenda.s] || "CLASSIFIED")}</span>
            <div style={{ color: T.text, fontFamily: SERIF, fontSize: 12.5, marginTop: 4 }}>{f.agenda.t}</div>
            {f.agendaOpen && f.agenda.s !== "confirmed" && <Row label="Watch them" sub="A season of paying attention." right="Watch" onClick={() => v11Act("watch", f.agendaId)} disabled={c.actions < 1} />}
            {f.agendaOpen && f.agenda.s === "confirmed" && <Row label="Expose them" sub="Make it public." right="Expose" onClick={() => v11Act("expose", f.agendaId)} disabled={c.actions < 1} tone={T.blood} />}
          </>
        ) : <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12 }}>Nothing anybody has noticed. Everybody wants something.</div>
      )}
    </>
  );
}

/* you go into the battle yourself: the War Room drops into the fight */
export function fightFront(game, key) {
  const { fightFront, c, setModal, startBattle } = game;
  const R = c.war && c.war.room; if (!R) return;
  const F = R.fronts[key]; if (!F || F.fought === R.clock) return;
  const ea = ((R.foes || {})[key] || []).filter((a) => a.men > 0).sort((a, b) => b.men - a.men)[0];
  const id = ea && ea.cmd && ea.cmd.id && NAMED[ea.cmd.id] && !isDead(c, ea.cmd.id) ? ea.cmd.id : null;
  const pool = (c.war.pool || eraOf(c).pool || ["hunter"]);
  setModal(null);
  setTimeout(() => startBattle(id || pool[pool.length - 1], { type: "warfront", key }, 0, "You went down to " + F.site + " yourself. " + (ea ? "The " + ea.n + " is in front of you, and so is the one who commands it." : "The enemy line is in front of you."), id ? undefined : { name: ea && ea.cmd ? ea.cmd.name : freshName(c, null), title: ea ? "commander of the " + ea.n : "enemy commander" }), 120);
}
