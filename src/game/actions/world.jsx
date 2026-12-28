/* actions/world */
import { PersonFile } from "../modals/personFile.jsx";
import { setStory } from "../world/figures.js";
import { FEUD_ACTS, feudAct, feudFight } from "../systems/feud.js";
import React from "react";
import { SERIF, T } from "../core/theme.js";
import { NAMED, eraOf, freshName } from "../data/shinobi.js";
import { isDead } from "../world/named.js";
import { chron, crisisBack } from "../world/chronicle.js";
import { CAREERS, careerWork, retireLife, treatInjury } from "../life/wholelife.js";
import { closeCase, investigate } from "../systems/inquiry.js";
import { agendaExpose, agendaWatch, disasterRelief, movementBack, secretDig, secretPublish, vendettaEnd } from "../world/consequences.js";
import { placeVisit } from "../world/memory.js";
import { ASSETS, DOCTRINES_WAR, PRIORITIES, councilDecide, crisisDecide, fieldAct, incidentDecide, occDecide,
  opStart, peaceTable, roomFix, roomRole, routeAct, useAsset, warAftermath, warMonth, warRole } from "../war/warroom.js";
import { planAct } from "../world/minds.js";
import { instReform, succBack, vacuumSteady } from "../world/institutions.js";
import { SOFT_KINDS, civilSide, distOf, softPower } from "../world/legacy.js";
import { PRISONER_KIND, PRISONER_VAL, prisonerAct, prisonerWhose } from "../clans/clanwar.js";
import { cap } from "../world/kagelines.js";
import { liveFoes } from "../war/greatwars.js";
import { P, cl, money, roll } from "../core/helpers.js";
import { act as doAffair, fightOf } from "../systems/affairs.js";

export function lifeUi(game, kind, a, b2) {
  const { lifeUi, commit, spend } = game;
  commit((c2, L) => {
    if (kind === "treat") { spend(c2); treatInjury(c2, L, a, b2); }
    else if (kind === "career") { const Cd = CAREERS.find((x) => x.id === a); if (!Cd || !Cd.need(c2)) return; spend(c2); c2.career = { id: a, xp: 0, since: c2.year }; P(L, "You work as " + (/^[aeiou]/i.test(Cd.n) ? "an " : "a ") + Cd.n.toLowerCase() + " now. " + Cd.d, "e"); chron(c2, { cat: "villages", line: c2.name, txt: c2.name + " works as " + (/^[aeiou]/i.test(Cd.n) ? "an " : "a ") + Cd.n.toLowerCase() + " now." }); }
    else if (kind === "work") { spend(c2); careerWork(c2, L); }
    else if (kind === "quit") { if (c2.career) P(L, "You have given up your profession, and somebody else has taken your place.", "n"); c2.career = null; }
    else if (kind === "retire") { spend(c2); retireLife(c2, L, a); }
    else if (kind === "investigate") { spend(c2); investigate(c2, L, a); }
    else if (kind === "close") { closeCase(c2, L, a, b2.how, b2.guess); }
  });
}

/* V11: every new thing you can do about the world */
/* 12.0: the world has agency, and so do you */
export function v12Act(game, kind, a, b2) {
  const { v12Act, commit, spend, endWar } = game;
  commit((c2, L) => {
    if (kind === "sim") { c2.simMode = a; return; } if (kind === "story") { setStory(c2, a); return; }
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
    else if (kind === "reopen") { const cs = (c2.cases || []).find((x) => x.id === a && x.cold); if (!cs) return; spend(c2); cs.cold = null; cs.reopened = c2.year; investigate(c2, L, a); }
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
    else if (kind === "priority" && boss) { R.priority = a; P(L, a ? "Your country puts something first from now on: " + PRIORITIES[a].n.toLowerCase() + ". " + PRIORITIES[a].d : "Your country puts nothing first anymore, and goes on as it was.", "n"); }
    else if (kind === "doctrine" && boss) { R.doctrine = a; P(L, "Your armies fight in a new way now: " + DOCTRINES_WAR[a].n.toLowerCase() + ".", "n"); }
    else if (kind === "op" && boss) opStart(c2, L, a);
    else if (kind === "asset") { const A = ASSETS.find((x) => x.id === a); if (A && (A.id !== "strike" || boss)) useAsset(c2, L, a, b2); }
    else if (kind === "spies") { R.spyMonth = R.month + "/" + c2.year; if (roll(80)) { R.intel = cl(R.intel + 12); P(L, "The agents came back, and you know more about the enemy's army than before.", "g"); } else P(L, "One of the agents did not come back, and the others found out nothing useful.", "b"); }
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

/* what is written down about somebody (modals/personFile.jsx). short: the page around it already says how you stand with them */
export function fileBody(game, f, short) { return <PersonFile game={game} f={f} short={short} />; }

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
