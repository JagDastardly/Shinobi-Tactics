/* modals/war */
import React from "react";
import { SERIF, T, UI } from "../core/theme.js";
import { VILLAGES } from "../data/villages.js";
import { NAMED, eraOf } from "../data/shinobi.js";
import { champsLeft, isDead } from "../world/named.js";
import { AH, lvlOf } from "../world/calendar.js";
import { ALLOC, ASSETS, COUNCIL_OPTS, DOCTRINES_WAR, GEN_TRAITS, INCIDENT_TEXT, OCC_MODES, OP_PHASES, ORDERS,
  PEACE_TERMS, PRIORITIES, ROE_RULES, TERRAIN, VSHORT, WEAK_BARRED, XP_LVL, approvalOf, commandDoctrine, docOf,
  eplanSeen, myClanWord, peaceOdds, preVillage, roomFix, roomPos, roomShort, warRole } from "../war/warroom.js";
import { cap, villageExists } from "../world/kagelines.js";
import { MAP_POS } from "../world/news.js";
import { committedAllies, foeSummary, foeWill, joinList, liveFoes } from "../war/greatwars.js";
import { cl } from "../core/helpers.js";
import { FIELD_ORDERS, FIELD_OUT, FIELD_STANCE, FIELD_STYLE_WORD, fieldForce } from "../war/field.js";
import { Bar, glass } from "../ui/art.jsx";
import { Modal, Row } from "../ui/pieces.jsx";
import { grade } from "../core/grades.js";

export function warModal(game) {
  const { modal, c, setModal, ui, warSwitch, openWarRoom, accent, warAct, fieldUi, duelClanHead, prisonersEl, isLeader } = game;
  return (modal === "war" && c.war && (() => {
    const ERA = eraOf(c); const w = c.war; const m = w.momentum;
    const bosses = (ERA.bosses || []).filter((b) => NAMED[b]);
    const nextBoss = bosses.find((b) => !isDead(c, b));
    return (
      <Modal wide title={w.name.toUpperCase()} accent={T.blood} onClose={() => setModal(null)}>
        {ui === "life" ? warSwitch("war") : <button onClick={() => openWarRoom()} style={{ background: T.blood, color: "#fff", borderRadius: 8, width: "100%" }} className="py-2.5 mb-3 text-sm font-bold sl-open-warroom">Open the War Room {"\u2192"} <span style={{ fontWeight: 500, opacity: .85 }}>{w.room ? "month " + w.room.month + " of 12" : "fronts, armies, plans, production, the peace table"}</span></button>}
        <div className="grid grid-cols-2 gap-2 mb-3">
          <div style={{ background: T.panel2, border: "1px solid " + accent + "66", borderRadius: 8 }} className="p-3">
            <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".2em" }} className="font-bold mb-1">YOUR SIDE</div>
            <div className="text-sm font-bold">{w.side}</div>
            <div style={{ color: T.dim }} className="text-xs mt-1">Your contribution: {w.contribution}</div>
          </div>
          <div style={{ background: T.panel2, border: "1px solid " + T.blood + "77", borderRadius: 8 }} className="p-3">
            <div style={{ color: T.blood, fontSize: 12, letterSpacing: ".2em" }} className="font-bold mb-1">AGAINST YOU</div>
            <div className="text-sm font-bold">{foeSummary(w) || w.enemyName}</div>
            <div style={{ color: T.dim }} className="text-xs mt-1">Commanded by {w.leaderName}{w.leaderTitle ? ", " + w.leaderTitle : ""}</div>
          </div>
        </div>
        {liveFoes(w).length > 1 && (
          <div style={{ background: T.panel2, border: "1px solid " + T.blood + "55", borderRadius: 8 }} className="p-3 mb-3">
            <div style={{ color: T.blood, fontSize: 12, letterSpacing: ".2em" }} className="font-bold mb-2">{liveFoes(w).length} FRONTS OPEN</div>
            {liveFoes(w).map((f, i) => {
              const isHere = w.foes.indexOf(f) === w.active;
              return (
                <div key={i} className="flex items-center gap-2 mb-1.5">
                  <span style={{ color: isHere ? T.gold : T.soft, fontFamily: SERIF, fontSize: 12, flex: 1 }}>
                    {isHere ? "\u25B8 " : ""}{f.name} <span style={{ color: T.dim }}>at {f.front}</span>
                  </span>
                  <div style={{ width: 64 }}><Bar v={cl(f.strength)} max={100} col={f.strength > 45 ? T.bad : T.gold} h={5} /></div>
                </div>
              );
            })}
            <Row label="Move your command to the next front" sub={"You cannot be everywhere. Whichever line you stand on is the one that gives."} right="Switch" onClick={() => warAct("switch")} />
          </div>
        )}
        {(w.allies || []).length > 0 && (
          <div style={{ background: T.panel2, border: "1px solid " + T.good + "44", borderRadius: 8 }} className="p-3 mb-3">
            <div style={{ color: T.good, fontSize: 12, letterSpacing: ".2em" }} className="font-bold mb-2">SWORN TO YOU</div>
            {w.allies.map((a, i) => (
              <div key={i} className="flex justify-between" style={{ fontFamily: SERIF, fontSize: 12, color: T.soft }}>
                <span>{cap(a.name)}</span>
                <span style={{ color: a.committed ? T.good : a.spent ? T.bad : T.dim }}>
                  {a.committed ? "in the field" : a.spent ? "will not come" : "not yet called"}
                </span>
              </div>
            ))}
            {w.allies.some((a) => !a.committed && !a.spent) && (
              <Row label="Call on your allies" sub={"Send for everyone sworn to you at once. They answer or they do not, and either way it is public."} right={w.called ? "Asked " + w.called + "\u00d7" : "Call"} onClick={() => warAct("call")} tone={T.good} />
            )}
          </div>
        )}
        <div style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: 8 }} className="p-3 mb-3">
          <div className="flex justify-between text-xs mb-1">
            <span style={{ color: T.dim }}>The front at <b style={{ color: T.text }}>{w.front}</b></span>
            <b style={{ color: m >= 60 ? T.good : m >= 35 ? T.gold : T.bad }}>{m}%</b>
          </div>
          <Bar v={m} max={100} col={m >= 60 ? T.good : m >= 35 ? T.gold : T.bad} h={8} />
          <div style={{ color: T.dim }} className="text-xs mt-2">
            {w.years} year{w.years === 1 ? "" : "s"} of fighting left · facing {w.enemyArmy}
            {committedAllies(w).length ? " · " + joinList(committedAllies(w).map((a) => a.name)) + " in the field with you" : ""}
            {w.intel ? " · you are holding their order of battle" : ""}
          </div>
          <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mt-2">Hold 60% or better when the fighting stops and your side wins. Hit zero and it collapses early.</div>
        </div>
        <Row label={"Hold the gap at " + w.front} sub={"A real fight against " + w.enemyArmy + ", and the line moves with it."} right="+9% on a win" onClick={() => warAct("front")} tone={T.blood} />
        {c.field && !c.field.done
          ? <Row label={"Back to the battle at " + c.field.site} sub={"Round " + (c.field.round + 1) + " of " + c.field.max + ", the " + c.field.unit + " against " + c.field.cmdr.name} right="Return" onClick={() => setModal("field")} tone={T.gold} />
          : <Row label="Take command in the field" sub={"Lead your " + fieldForce(c).size + " against " + w.leaderName + "'s forces at " + w.front + ". Six rounds: read their moves, give the orders, lead from the front or go after their commander." + (c.fieldRec ? " Your record: " + c.fieldRec.won + " won, " + c.fieldRec.lost + " lost." : "")} right="Battle" onClick={() => fieldUi("start")} disabled={c.actions < 1} tone={T.gold} />}
        <Row label={"Burn " + w.enemyName + "'s supply camp"} sub={"In and out behind " + w.front + " before the alarm. Speed " + grade(c.stats.spd)} right="+7 to 14%" onClick={() => warAct("raid")} />
        <Row label="Scout their lines" sub={"Bring back their order of battle. Your next engagement starts on your terms."} right={w.intel ? "Held" : "+4 to 9%"} onClick={() => warAct("scout")} disabled={!!w.intel} />
        <Row label="Run the field hospital" sub="Unglamorous, and it saves more people than the front does." right="+4 to 9%" onClick={() => warAct("medic")} />
        {c.war.foeClan && <Row label={"Call out " + c.war.leaderName} sub={"Head of the " + c.war.foeClan + ", in front of both war bands. Beat them and the line breaks, and then you decide: kill them, or take them alive. Lose and you do not come back."} right="+35% · lethal" onClick={duelClanHead} tone={T.blood} />}
        <Row label={"Take prisoners at " + w.front} sub={"Hit one of " + w.enemyName + "'s outposts before dawn and bring people back alive, to ransom, trade, turn or hold. Speed " + grade(c.stats.spd) + ", intellect " + grade(c.stats.int)} right="+4 to 8%" onClick={() => warAct("captives")} />
        {prisonersEl()}
        {c.akatsuki && <Row label={w.akHelp ? "The Akatsuki are in this one" : "Send word to the Akatsuki"}
          sub={w.akHelp ? "Two of them are on the front and neither side is advancing." : "They do not take orders and they do not fight for free. Ask anyway: infamy " + c.infamy + ", " + (c.akatsuki.jobs || 0) + " jobs behind you."}
          right={w.akHelp ? "In the field" : "Ask"} onClick={() => warAct("callak")} disabled={!!w.akHelp || c.actions < 1} tone={T.blood} />}
        {c.anbu && (w.foes || [])[w.active] && <Row label={"Put " + w.leaderName + " in the ground yourself"} sub={"Mask on, into their command post at " + w.front + ". If it works their army finds out at dawn. If it does not, everyone knows who sent you."} right="+22% · lethal" onClick={() => warAct("assassinate")} tone={T.epic} />}
        {isLeader(c) && (w.foes || [])[w.active] && <Row label={"Meet " + w.leaderName + " on the field"} sub={"Kage against Kage, alone, in front of both armies. Nobody who watches it will talk about anything else for a generation."} right="+30% · lethal" onClick={() => warAct("kagevkage")} tone={T.gold} />}
        {(() => {
          /* how many they have left to send, so the call is a finite resource and not a faucet */
          const foeNow = (w.foes || [])[w.active];
          const left = champsLeft(c, foeNow);
          const byName = (foeNow && foeNow.champRoster ? foeNow.champRoster.named : (w.champs || [])).filter((x) => !isDead(c, x) && NAMED[x]);
          return (
            <Row label="Answer their champion"
              sub={left === 0
                ? "They have nobody left to send forward."
                : byName.length
                ? "Names still fighting for them: " + byName.map((x) => NAMED[x].name).join(", ")
                : left > 0
                ? left + " still willing to come out and meet you"
                : "They will send somebody forward."}
              right={left === 0 ? "None left" : "+16% on a win"}
              onClick={() => warAct("champion")} disabled={left === 0 || c.actions < 1} />
          );
        })()}
        {bosses.length > 0 && (
          <>
            <div style={{ color: T.blood, letterSpacing: ".2em", fontSize: 12 }} className="mt-4 mb-1 font-bold">THE ENEMY COMMAND</div>
            <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">
              {nextBoss
                ? "Break through all of them and the war ends the moment you do. Needs 70% momentum to push, and " + NAMED[nextBoss].name + " is next."
                : "There is nobody left standing on their side."}
            </div>
            {bosses.map((bid) => {
              const dead = isDead(c, bid); const isNext = bid === nextBoss;
              return <Row key={bid} label={NAMED[bid].name} sub={dead ? "Already dead by your hand or somebody else's" : isNext ? NAMED[bid].title + ": " + NAMED[bid].desc : "Behind " + NAMED[nextBoss].name}
                right={dead ? "Down" : "Lvl " + grade(lvlOf(c, bid))} onClick={() => warAct("boss")} disabled={dead || !isNext || m < 70} tone={isNext && m >= 70 ? T.blood : null} />;
            })}
          </>
        )}
      </Modal>
    );
  })());
}

export function warroomModal(game) {
  const { modal, c, setModal, wrFront, warSwitch, warRoomAct, bt, accent, setWarTab, warTab, setBvFront, bvFront,
    setWrFront, fightFront, peaceSel, setPeaceSel, setMapMode } = game;
  return (modal === "warroom" && (() => {
    const w = c.war;
    const R = w && w.room;
    const RED = T.blood;
    if (!w || !R) return (
      <Modal title="THE WAR ROOM" accent={RED} onClose={() => setModal(null)}>
        <div style={{ color: T.soft, fontFamily: SERIF }} className="text-sm">{w ? "The War Room is being set up." : "There is no war. The maps are rolled up and the room is locked, and everybody who walks past it is glad."}</div>
        {(c.chron || []).filter((x) => /The Peace of|OPERATION|encircled and destroyed/.test(x.txt)).slice(-6).reverse().map((x) => <div key={x.id} style={{ color: T.dim, fontFamily: SERIF, fontSize: 12.5 }} className="mt-1">{x.y} AH: {x.txt}</div>)}
      </Modal>
    );
    const role = warRole(c);
    const boss = role === "kage";
    const foes = liveFoes(w);
    const H = ({ children, col }) => <div style={{ color: col || T.dim, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mt-4 mb-2">{children}</div>;
    const Bar = ({ v, col, h }) => <div style={{ height: h || 4, background: "rgba(0,0,0,.5)", borderRadius: 99 }}><div style={{ width: cl(v) + "%", height: "100%", background: col, borderRadius: 99 }} /></div>;
    const est = (men) => { if (R.intel >= 80) return "Confirmed strength: " + Math.round(men / 100) * 100; if (R.intel < 20) return "Unknown force"; const e = (100 - R.intel) / 140; return "Estimated " + (Math.round(men * (1 - e) / 1000) * 1000).toLocaleString() + "–" + (Math.round(men * (1 + e) / 1000) * 1000).toLocaleString(); };
    roomFix(c, R);
    const tabs = [["fronts", "Fronts"], ["armies", "Armies"], ["logistics", "Logistics"], ["plans", "Plans"], ["production", "Production"], ["intel", "Intelligence"], ["assets", "Assets"], ["politics", "Politics"], Object.keys(R.occ || {}).length ? ["occupation", "Occupation" + (Object.values(R.occ).some((o) => !o.mode) ? " •" : "")] : null, ["peace", "Peace" + (Object.keys(R.offers || {}).filter((k) => foes.some((f) => f.key === k)).length ? " •" : "")], ["part", "Your part"], ["command", "Command"]].filter(Boolean);
    const pending = boss && (R.council || R.incident || R.crisis);
    const yearDone = R.month >= 12;
    const PolBar = ({ k, n }) => <div className="flex items-center gap-2 mb-1"><span style={{ minWidth: 118, color: T.soft, fontSize: 12 }}>{n}</span><div style={{ flex: 1 }}><Bar v={R.pol[k]} col={R.pol[k] >= 55 ? T.good : R.pol[k] >= 35 ? T.gold : RED} h={6} /></div><b style={{ width: 34, textAlign: "right", fontSize: 12 }}>{Math.round(R.pol[k])}%</b></div>;
    const mine = (k) => R.armies.filter((a) => a.front === k && a.men > 0);
    const home = roomPos(c, c.village);
    const pv = preVillage(c);
    const selFront = wrFront && foes.some((f) => f.key === wrFront) ? wrFront : (foes[0] || {}).key;
    return (
      <Modal wide title="THE WAR ROOM" accent={RED} onClose={() => setModal(null)}>
        {warSwitch("warroom")}
        <div className="flex justify-between items-baseline gap-2 flex-wrap">
          <div>
            <div style={{ color: RED, fontSize: 12, letterSpacing: ".3em" }} className="font-bold">{w.great ? "GREAT WAR" : "WAR"} · {boss ? "YOU COMMAND" : role.toUpperCase() + ": YOU SERVE"}</div>
            <div style={{ fontFamily: SERIF, fontSize: 21 }} className="font-bold">{w.name}</div>
            <div style={{ color: T.dim, fontSize: 12 }}>{AH(c.year)} · month {R.month} of 12 · {foes.length} front{foes.length === 1 ? "" : "s"} · the war overall at {w.momentum}%</div>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button onClick={() => warRoomAct("advance", 1)} disabled={yearDone || !!bt || pending} style={{ background: yearDone || pending ? T.panel2 : RED, color: yearDone || pending ? T.dim : "#fff", borderRadius: 8, opacity: yearDone || pending ? .6 : 1 }} className="px-3 py-2 text-xs font-bold">Continue → 1 month</button>
            <button onClick={() => warRoomAct("advance", 3)} disabled={yearDone || !!bt || pending} style={{ background: T.panel2, color: yearDone || pending ? T.dim : T.text, border: "1px solid " + RED + "88", borderRadius: 8, opacity: yearDone || pending ? .6 : 1 }} className="px-3 py-2 text-xs font-bold">Advance war → 3 months</button>
          </div>
        </div>
        {yearDone && <div style={{ color: T.gold, fontFamily: SERIF, fontSize: 12.5, marginTop: 6 }}>The year is over. Advance the year to continue the war; you get older with it.</div>}
        {boss && R.council && (
          <div style={{ ...glass(T.gold), marginTop: 10 }} className="p-3.5 sl-war-council">
            <div style={{ color: T.gold, fontSize: 12, letterSpacing: ".3em" }} className="font-bold">WAR COUNCIL · MONTH {R.month}</div>
            {R.council.sp.map((sp, i) => (
              <div key={i} className="mt-2"><div style={{ color: T.text, fontSize: 12.5 }} className="font-bold">{sp.name} <span style={{ color: T.dim, fontWeight: 500, fontSize: 12 }}>{sp.role}</span></div><div style={{ color: T.soft, fontFamily: SERIF, fontSize: 13.5 }}>“{sp.line}” <span style={{ color: T.dim, fontSize: 12, fontFamily: UI }}>→ {COUNCIL_OPTS[sp.rec]}</span></div></div>
            ))}
            <div className="flex gap-1.5 flex-wrap mt-3">
              {Object.entries(COUNCIL_OPTS).map(([k2, n2]) => { const n3 = R.council.sp.filter((sp) => sp.rec === k2).length; return <button key={k2} onClick={() => warRoomAct("council", k2)} style={{ background: T.panel2, color: T.text, border: "1px solid " + T.gold + "77", borderRadius: 8 }} className="px-3 py-1.5 text-xs font-bold">{n2.toUpperCase()}{n3 ? " · " + n3 + " for" : ""}</button>; })}
            </div>
            <div style={{ color: T.dim, fontSize: 12, marginTop: 6 }}>They will remember who you listened to.</div>
          </div>
        )}
        {boss && R.incident && (
          <div style={{ ...glass(RED), marginTop: 10 }} className="p-3.5 sl-war-incident">
            <div style={{ color: RED, fontSize: 12, letterSpacing: ".3em" }} className="font-bold">INCIDENT · {R.incident.site.toUpperCase()}</div>
            <div style={{ fontFamily: SERIF, fontSize: 15, marginTop: 4 }}>{R.incident.cmd} {INCIDENT_TEXT[R.incident.kind].us} at {R.incident.site}.</div>
            <div style={{ color: T.dim, fontSize: 12, marginTop: 2 }}>{R.incident.rule ? "This breaks your own rules of engagement." : "Your rules of engagement did not forbid it. Everybody else's did."}</div>
            <div className="flex gap-1.5 flex-wrap mt-3">
              {[["allow", "Allow it"], ["punish", "Punish the commander"], ["deny", "Deny responsibility"], ["report", "Report it to Tetsu"]].filter(([k2]) => !(pv && k2 === "report")).map(([k2, n2]) => <button key={k2} onClick={() => warRoomAct("incident", k2)} style={{ background: T.panel2, color: T.text, border: "1px solid " + RED + "77", borderRadius: 8 }} className="px-3 py-1.5 text-xs font-bold">{n2}</button>)}
            </div>
          </div>
        )}
        {boss && R.crisis && (
          <div style={{ ...glass(RED), marginTop: 10 }} className="p-3.5 sl-war-crisis">
            <div style={{ color: RED, fontSize: 12, letterSpacing: ".3em" }} className="font-bold">NATIONAL CRISIS</div>
            <div style={{ fontFamily: SERIF, fontSize: 15, marginTop: 4 }}>{pv ? "The clan is exhausted." : "The country is exhausted."} War exhaustion {Math.round(R.exhaust)}%, approval {approvalOf(R)}%.</div>
            <Row label="Continue the war and risk your government" sub="The council will start counting votes against you." right="Continue" onClick={() => warRoomAct("crisis", "continue")} tone={RED} />
            <Row label="Negotiate from a weaker position" sub="They will talk. You cannot ask for annexation, abdication, disarmament or reparations." right="Negotiate" onClick={() => warRoomAct("crisis", "negotiate")} />
          </div>
        )}
        <div className="grid gap-2 mt-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))" }}>
          {[["Your dead", R.cas.mine.toLocaleString(), RED], ["Their dead", R.cas.theirs.toLocaleString(), T.soft], ["Armies", R.armies.filter((a) => a.men > 0).length + " · " + Math.round(R.armies.reduce((s2, a) => s2 + a.men, 0) / 1000) + "k", T.soft], ["Intelligence", R.intel + "%", R.intel >= 60 ? T.good : T.gold]].map(([k2, v2, col]) => (
            <div key={k2} style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: 10, padding: "7px 10px" }}><div style={{ fontFamily: SERIF, fontSize: 17, color: col, lineHeight: 1 }} className="font-bold">{v2}</div><div style={{ color: T.dim, fontSize: 12, letterSpacing: ".08em", marginTop: 2 }}>{k2.toUpperCase()}</div></div>
          ))}
          <div style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: 10, padding: "7px 10px" }}>
            <div className="flex justify-between"><span style={{ color: T.dim, fontSize: 12, letterSpacing: ".08em" }}>WAR EXHAUSTION</span><b style={{ color: R.exhaust >= 60 ? RED : T.soft, fontSize: 12 }}>{Math.round(R.exhaust)}%</b></div>
            <div className="mt-1.5"><Bar v={R.exhaust} col={R.exhaust >= 60 ? RED : T.gold} h={5} /></div>
          </div>
        </div>
        {/* the theatre: every front drawn from your village to theirs, with the line where it actually is */}
        <div style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(40,24,24,.5), rgba(6,8,12,.9))", border: "1px solid " + T.line, borderRadius: 12, overflow: "hidden", marginTop: 10 }}>
          <svg viewBox="0 0 1000 600" style={{ width: "100%", height: "auto", display: "block", maxHeight: 260 }} className="sl-theatre">
            {VILLAGES.filter((v) => MAP_POS[v.id]).map((v) => { const [x, y] = MAP_POS[v.id]; const inWar = !pv && (v.id === c.village || foes.some((f) => f.key === v.id) || committedAllies(w).some((a) => a.key === v.id)); return <g key={v.id} opacity={inWar ? 1 : pv ? .22 : .35}><circle cx={x} cy={y} r={v.id === c.village ? 46 : 38} fill={v.id === c.village ? accent : foes.some((f) => f.key === v.id) ? RED : "#8fa3b8"} opacity=".35" /><text x={x} y={y + 9} textAnchor="middle" fill="#e8e4d8" fontSize="25" fontWeight="700">{villageExists(c, v.id) ? VSHORT[v.id] || v.name : v.land.replace(/^Land of /, "")}</text></g>; })}
            {pv && (() => { const [hx, hy] = home; return <g><circle cx={hx} cy={hy} r="30" fill={accent} opacity=".55" /><text x={hx} y={hy - 38} textAnchor="middle" fill="#fff" fontSize="24" fontWeight="800">{myClanWord(c).toUpperCase()}</text></g>; })()}
            {pv && foes.map((f) => { const [fx, fy] = roomPos(c, f.key); return <g key={"cl" + f.key}><circle cx={fx} cy={fy} r="26" fill={RED} opacity=".55" /><text x={fx} y={fy - 34} textAnchor="middle" fill="#ffd9d0" fontSize="22" fontWeight="800">{roomShort(c, f.key).toUpperCase()}</text></g>; })}
            {foes.filter((f) => MAP_POS[f.key] || pv).map((f) => {
              const [x2, y2] = roomPos(c, f.key); const F = R.fronts[f.key] || { line: 50 };
              const t = 0.15 + 0.7 * (F.line / 100); const mx = home[0] + (x2 - home[0]) * t, my = home[1] + (y2 - home[1]) * t;
              return (
                <g key={f.key}>
                  <line x1={home[0]} y1={home[1]} x2={mx} y2={my} stroke={accent} strokeWidth="12" opacity=".75" />
                  <line x1={mx} y1={my} x2={x2} y2={y2} stroke={RED} strokeWidth="12" opacity=".75" />
                  <circle cx={mx} cy={my} r="17" fill="#0b0d11" stroke={T.gold} strokeWidth="5" />
                  <text x={mx} y={my - 26} textAnchor="middle" fill={T.gold} fontSize="24" fontWeight="800">{F.line}{F.siege ? " · SIEGE" : F.occupied ? " · OCCUPIED" : ""}</text>
                </g>
              );
            })}
          </svg>
        </div>
        <div className="flex gap-1.5 mt-3 mb-1 overflow-x-auto sl-quick">
          {tabs.map(([k2, n2]) => <button key={k2} onClick={() => setWarTab(k2)} style={{ flexShrink: 0, background: warTab === k2 ? RED : T.panel2, color: warTab === k2 ? "#fff" : T.soft, border: "1px solid " + (warTab === k2 ? RED : T.line), borderRadius: 99 }} className="px-3 py-1.5 text-xs font-semibold">{n2}</button>)}
        </div>
        {!boss && ["fronts", "armies", "plans", "production"].includes(warTab) && <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12 }} className="mt-2">You can see all of it. {pv ? "Only the head of the clan gives the orders." : "Only the Kage gives the orders."} Your part is under Your part.</div>}

        {warTab === "fronts" && foes.map((f) => {
          const F = R.fronts[f.key] || { line: 50, order: "hold", site: f.front };
          const ms = mine(f.key); const ts = (R.foes[f.key] || []).filter((a) => a.men > 0);
          return (
            <div key={f.key} style={{ background: T.panel2, border: "1px solid " + (F.line <= 20 ? RED : T.line), borderRadius: 10 }} className="p-3 mt-2">
              <div className="flex justify-between items-baseline gap-2 flex-wrap">
                <span style={{ fontFamily: SERIF, fontSize: 14.5 }} className="font-bold">{(VSHORT[f.key] || f.name).toUpperCase()} FRONT · {F.site}</span>
                <span style={{ color: T.dim, fontSize: 12 }}>their will {Math.round(foeWill(f))} · {(F.cas || 0).toLocaleString()} dead here</span>
              </div>
              <div style={{ position: "relative", height: 16, borderRadius: 99, overflow: "hidden", marginTop: 8, background: RED + "55" }}>
                <div style={{ width: F.line + "%", height: "100%", background: "linear-gradient(90deg," + accent + "88," + accent + ")" }} />
                <div style={{ position: "absolute", left: "calc(" + F.line + "% - 1px)", top: 0, bottom: 0, width: 3, background: T.gold }} />
              </div>
              <div className="flex justify-between" style={{ fontSize: 12, color: T.dim, marginTop: 2 }}><span>{w.side}</span><span>line {F.line}{F.siege ? " · their capital is under siege" : F.occupied ? " · you occupy their border country" : F.line <= 12 ? " · they are at your walls" : ""}</span><span>{f.name}</span></div>
              <div style={{ color: T.soft, fontSize: 12, marginTop: 5 }}>Yours: {ms.length ? ms.map((a) => a.n + " (" + Math.round(a.men / 1000) + "k)").join(", ") : "nobody assigned"}. Theirs: {ts.length ? ts.map((a) => (R.intel >= 20 ? a.n : "a force") + " (" + est(a.men).replace(/^Estimated |^Confirmed strength: /, "") + ")").join(", ") : "nothing left in the field"}.</div>
              <div className="flex gap-1 flex-wrap mt-2">
                {Object.entries(ORDERS).map(([k3, O]) => <button key={k3} title={O.d} onClick={() => warRoomAct("order", f.key, k3)} disabled={!boss} style={{ background: F.order === k3 ? RED : "transparent", color: F.order === k3 ? "#fff" : boss ? T.soft : T.dim, border: "1px solid " + (F.order === k3 ? RED : T.line), borderRadius: 6, padding: "1px 8px", fontSize: 12, fontWeight: 700 }}>{O.n}</button>)}
              </div>
              <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12, marginTop: 3 }}>{(ORDERS[F.order] || ORDERS.hold).d}</div>
              <div style={{ color: T.soft, fontSize: 12, marginTop: 5 }}><b>{F.terrain}</b> <span style={{ color: T.dim }}>{(TERRAIN[F.terrain] || {}).d}</span> · <b>{F.weather}</b>{F.infra && F.infra.bridge === false ? " · the bridge is down" : ""}{F.infra && F.infra.medical ? " · medical station" : ""}{(R.routes[f.key] || {}).cut ? " · SUPPLY CUT" : ""}</div>
              {(() => { const sn = eplanSeen(R, R.eplans[f.key]); return sn ? <div style={{ color: sn.lvl >= 2 ? RED : T.dim, fontSize: 12, marginTop: 2, fontWeight: sn.lvl >= 2 ? 700 : 500 }}>{sn.t}</div> : null; })()}
              <button onClick={() => setBvFront(bvFront === f.key ? null : f.key)} style={{ color: T.gold, fontSize: 12, marginTop: 5 }} className="font-semibold">{bvFront === f.key ? "Close the battlefield" : "Battlefield view →"}</button>
              {bvFront === f.key && (() => {
                const ms = mine(f.key).reduce((s2, a) => s2 + a.men, 0); const tsn = (R.foes[f.key] || []).filter((a) => a.men > 0).reduce((s2, a) => s2 + a.men, 0);
                const done2 = F.fought === R.clock;
                return (
                  <div style={{ background: "rgba(0,0,0,.35)", border: "1px solid " + T.line, borderRadius: 10, marginTop: 8 }} className="p-3 sl-battlefield">
                    <div style={{ color: T.gold, fontSize: 12, letterSpacing: ".26em" }} className="font-bold">BATTLE OF {F.site.replace(/^the /, "").toUpperCase()}</div>
                    <div style={{ color: T.soft, fontSize: 12 }}>Terrain: {F.terrain} · Weather: {F.weather} · Your force: {ms.toLocaleString()} · Enemy: {R.intel >= 60 ? tsn.toLocaleString() : "~" + (Math.round(tsn / 5000) * 5000).toLocaleString()}</div>
                    <pre style={{ fontFamily: "ui-monospace, monospace", fontSize: 12, lineHeight: 1.25, color: T.soft, margin: "8px 0", textAlign: "center" }}>{"       " + roomShort(c, f.key).toUpperCase() + "\n   " + "█".repeat(Math.max(3, Math.min(15, Math.round(tsn / 3000)))) + "\n      ↓ ↓\n" + "─".repeat(15) + "  ← LINE " + F.line + "\n   ▲       ▲\n " + mine(f.key).slice(0, 2).map((a) => a.n.split(" ")[0] + " " + (VSHORT[c.village] || "")).join("  ")}</pre>
                    {boss ? (
                      <div className="flex gap-1.5 flex-wrap">
                        {[["reserves", "Commit reserves"], ["retreat", "Order retreat"], ["flank", "Attack the flank"], ["commander", "Call the commander"], ["delegate", "Delegate"]].map(([k2, n2]) => <button key={k2} onClick={() => warRoomAct("field", f.key, k2)} disabled={done2} style={{ background: T.panel2, color: done2 ? T.dim : T.text, border: "1px solid " + T.line, borderRadius: 8 }} className="px-2.5 py-1 text-xs font-bold">{n2}</button>)}
                        <button onClick={() => { setWarTab("assets"); setWrFront(f.key); }} style={{ background: T.panel2, color: T.text, border: "1px solid " + T.line, borderRadius: 8 }} className="px-2.5 py-1 text-xs font-bold">Deploy an asset</button>
                      </div>
                    ) : null}
                    <button onClick={() => fightFront(f.key)} disabled={done2 || !!bt} style={{ background: done2 ? T.panel2 : RED, color: done2 ? T.dim : "#fff", borderRadius: 8, marginTop: 8 }} className="px-3 py-1.5 text-xs font-bold">Personally enter the battle</button>
                    {done2 && <div style={{ color: T.dim, fontSize: 12, marginTop: 4 }}>This front's battle has been fought this month.</div>}
                  </div>
                );
              })()}
            </div>
          );
        })}

        {warTab === "armies" && R.armies.map((a) => (
          <div key={a.id} style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: 10, opacity: a.men > 0 ? 1 : .5 }} className="p-3 mt-2">
            <div className="flex justify-between items-baseline gap-2 flex-wrap">
              <span style={{ fontFamily: SERIF, fontSize: 14.5 }} className="font-bold">{a.n}</span>
              <span style={{ color: T.dim, fontSize: 12 }}>{a.men.toLocaleString()} personnel · {(XP_LVL[a.xp] || XP_LVL[1])[0]}</span>
            </div>
            <div style={{ color: T.soft, fontSize: 12 }}>Commander: <b>{a.cmd ? a.cmd.name : "none"}</b>{a.wounded ? " (wounded)" : ""} {a.cmd && a.cmd.traits.map((t2) => <span key={t2} title={(GEN_TRAITS[t2] || {}).d} style={{ color: T.gold, fontSize: 12, border: "1px solid " + T.gold + "55", borderRadius: 4, padding: "0 5px", marginLeft: 4 }}>{t2}</span>)}</div>
            <div className="grid gap-x-3 mt-1.5" style={{ gridTemplateColumns: "repeat(3, 1fr)", fontSize: 12 }}>
              {[["Morale", a.morale], ["Organisation", a.org], ["Supply", a.supply]].map(([k2, v2]) => <div key={k2}><div className="flex justify-between" style={{ color: T.dim }}><span>{k2}</span><span>{Math.round(v2)}%</span></div><Bar v={v2} col={v2 >= 60 ? T.good : v2 >= 35 ? T.gold : RED} /></div>)}
            </div>
            <div style={{ color: T.dim, fontSize: 12, marginTop: 4 }}>Attached: {a.att.join(", ")}</div>
            <div style={{ color: T.soft, fontSize: 12, marginTop: 4 }}>Formed {a.formed} · Battles {a.battles || 0} · Victories {a.wins || 0} · Defeats {a.losses || 0} · Withdrawals {a.withdrawals || 0}</div>
            {(a.honors || []).length > 0 && <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".18em", marginTop: 4 }} className="font-bold">BATTLE HONOURS</div>}
            {(a.honors || []).slice().reverse().slice(0, 6).map((h2, i2) => <div key={i2} style={{ color: h2.r === "Victory" ? T.good: h2.r === "Defeat" ? RED: T.dim, fontFamily: SERIF, fontSize: 12 }}>{h2.n}: {h2.r} <span style={{ color: T.dim, fontSize: 12 }}>{h2.y}</span></div>)}
            <div className="flex gap-1 flex-wrap mt-1.5 items-center"><span style={{ color: T.dim, fontSize: 12 }}>Front:</span>
              {foes.map((f) => <button key={f.key} onClick={() => warRoomAct("assign", a.id, f.key)} disabled={!boss} style={{ background: a.front === f.key ? T.gold : "transparent", color: a.front === f.key ? "#0b0d11" : boss ? T.soft : T.dim, border: "1px solid " + T.line, borderRadius: 6, padding: "0 7px", fontSize: 12, fontWeight: 700 }}>{VSHORT[f.key] || f.name}</button>)}
            </div>
          </div>
        ))}

        {warTab === "plans" && (
          <>
            <p style={{ color: T.soft, fontFamily: SERIF }} className="text-sm mt-2">An operation runs in four phases: break the front, encircle an army, advance on their capital, force surrender. The front's orders follow the plan until you change them. Ten months without progress and it is called off.</p>
            {(R.ops || []).slice().reverse().map((op) => (
              <div key={op.id} style={{ background: T.panel2, border: "1px solid " + (op.done === "success" ? T.gold : op.done ? T.line : RED + "77"), borderRadius: 10 }} className="p-3 mt-2">
                <div className="flex justify-between items-baseline gap-2"><span style={{ fontFamily: SERIF, fontSize: 14.5 }} className="font-bold">{op.n}</span><span style={{ color: op.done === "success" ? T.gold : op.done ? T.dim : RED, fontSize: 12, letterSpacing: ".16em" }} className="font-bold">{op.done ? op.done.toUpperCase() : "UNDER WAY"}</span></div>
                <div style={{ color: T.dim, fontSize: 12 }}>Against {((w.foes || []).find((f) => f.key === op.key) || {}).name} · led by the {(R.armies.find((a) => a.id === op.army) || {}).n || "army on that front"}</div>
                {OP_PHASES.map(([k3, n3, d3], i) => <div key={k3} style={{ color: i < op.phase || op.done === "success" ? T.good : i === op.phase && !op.done ? T.text : T.dim, fontFamily: SERIF, fontSize: 12.5 }}>{i < op.phase || op.done === "success" ? "✓" : i === op.phase && !op.done ? "▸" : "·"} Phase {["I", "II", "III", "IV"][i]}: {n3}. <span style={{ color: T.dim, fontSize: 12 }}>{d3}</span></div>)}
              </div>
            ))}
            {boss && (
              <div style={{ ...glass(RED), marginTop: 10 }} className="p-3">
                <div style={{ color: RED, fontSize: 12, letterSpacing: ".2em" }} className="font-bold mb-1.5">NEW OPERATION</div>
                <div className="flex gap-1 flex-wrap">{foes.map((f) => <button key={f.key} onClick={() => setWrFront(f.key)} style={{ background: selFront === f.key ? RED : "transparent", color: selFront === f.key ? "#fff" : T.soft, border: "1px solid " + T.line, borderRadius: 6, padding: "1px 8px", fontSize: 12, fontWeight: 700 }}>{f.name}</button>)}</div>
                <Row label="Begin operation" sub={"Against " + ((foes.find((f) => f.key === selFront) || {}).name || "them") + ", led by the strongest army on that front."} right="Begin" onClick={() => warRoomAct("op", selFront)} disabled={!selFront || (R.ops || []).some((o) => !o.done && o.key === selFront)} tone={RED} />
              </div>
            )}
          </>
        )}

        {warTab === "production" && (
          <>
            <H col={RED}>NATIONAL EFFORT</H>
            {ALLOC.map(([k2, n2, d2]) => (
              <div key={k2} className="flex items-center gap-2 mb-1.5">
                <span style={{ minWidth: 110, color: T.soft, fontSize: 12 }} title={d2}>{n2}</span>
                <div style={{ flex: 1 }}><Bar v={R.alloc[k2] * 2.5} col={RED} h={6} /></div>
                <b style={{ width: 34, textAlign: "right", fontSize: 12 }}>{R.alloc[k2]}%</b>
                <button onClick={() => warRoomAct("alloc", k2, -5)} disabled={!boss || R.alloc[k2] <= 0} style={{ color: T.soft, border: "1px solid " + T.line, borderRadius: 4, width: 22 }}>{"−"}</button>
                <button onClick={() => warRoomAct("alloc", k2, 5)} disabled={!boss || R.alloc[k2] >= 40} style={{ color: T.soft, border: "1px solid " + T.line, borderRadius: 4, width: 22 }}>+</button>
              </div>
            ))}
            <div style={{ color: T.dim, fontSize: 12 }}>Everything competes for the same hundred.</div>
            <H col={RED}>NATIONAL PRIORITY</H>
            {[[null, { n: "No special priority", d: "The country goes on as it was." }]].concat(Object.entries(PRIORITIES)).map(([k2, P2]) => <Row key={k2 || "none"} label={P2.n} sub={P2.d} right={R.priority === k2 ? "Current" : "Set"} onClick={() => warRoomAct("priority", k2)} disabled={!boss || R.priority === k2} tone={R.priority === k2 ? T.good : null} />)}
            <H col={RED}>MILITARY DOCTRINE</H>
            {R.doctrine && <div style={{ color: T.soft, fontSize: 12, marginBottom: 4 }}>{(DOCTRINES_WAR[R.doctrine] || {}).n}: mastery {Math.round(((docOf(R).mastery || 1) - 1) * 200)}%. A doctrine gets stronger the longer you fight by it; changing starts over.</div>}
            {Object.entries(DOCTRINES_WAR).map(([k2, D2]) => <Row key={k2} label={D2.n} sub={D2.d} right={R.doctrine === k2 ? "Current" : "Adopt"} onClick={() => warRoomAct("doctrine", k2)} disabled={!boss || R.doctrine === k2} tone={R.doctrine === k2 ? T.good : null} />)}
          </>
        )}

        {warTab === "intel" && (
          <>
            <div className="flex items-center gap-2 mt-3"><span style={{ color: T.dim, fontSize: 12, letterSpacing: ".12em", minWidth: 90 }}>INTELLIGENCE</span><div style={{ flex: 1 }}><Bar v={R.intel} col={R.intel >= 60 ? T.good : T.gold} h={6} /></div><b style={{ fontSize: 12 }}>{R.intel}%</b></div>
            <div style={{ color: T.dim, fontSize: 12, marginTop: 2 }}>Under 20 you see only that something is out there. Past 50, who commands it. Past 70, what they are planning. Past 80, exact numbers.</div>
            {foes.map((f) => (
              <div key={f.key} className="mt-2">
                <div style={{ color: T.soft, fontSize: 12, letterSpacing: ".2em" }} className="font-bold">{f.name.toUpperCase()}</div>
                {(R.foes[f.key] || []).filter((a) => a.men > 0).map((a) => (
                  <div key={a.id} style={{ fontFamily: SERIF, fontSize: 12.5, color: T.soft }}>
                    {R.intel < 20 ? "Unknown force detected near " + (R.fronts[f.key] || {}).site + "." : a.n + (R.intel >= 50 && a.cmd ? ", commanded by " + a.cmd.name + (a.cmd.traits.length ? " (" + a.cmd.traits.join(", ") + ")" : "") : "") + ". " + est(a.men) + "." + (R.intel >= 70 ? " " + (a.morale < 50 ? "Morale is breaking." : a.supply < 40 ? "They are short of food." : "Preparing an offensive.") : "")}
                  </div>
                ))}
              </div>
            ))}
            <H col={RED}>ENEMY PLANS</H>
            {foes.map((f) => { const sn = eplanSeen(R, R.eplans[f.key]); return <div key={f.key} style={{ fontFamily: SERIF, fontSize: 12.5, color: sn && sn.lvl >= 2 ? T.text : T.soft }}><b>{f.name}:</b> {sn ? sn.t : "No plan yet that anybody can see."}{R.intel >= 50 && R.foeDoc && R.foeDoc[f.key] ? " They fight by " + (DOCTRINES_WAR[R.foeDoc[f.key]] || {}).n.toLowerCase() + "." : ""}</div>; })}
            <Row label="Send spies" sub="Agents behind their lines for a month. They come back with numbers, or they do not come back." right="Send" onClick={() => warRoomAct("spies")} disabled={!(boss || role === "anbu") || R.spyMonth === R.month + "/" + c.year} />
          </>
        )}

        {warTab === "assets" && (
          <>
            <p style={{ color: T.soft, fontFamily: SERIF }} className="text-sm mt-2">Things that change a front in an afternoon, and the world's opinion of you for a generation. Each can be used once in a war.</p>
            <div className="flex gap-1 flex-wrap mb-2"><span style={{ color: T.dim, fontSize: 12 }}>Target front:</span>{foes.map((f) => <button key={f.key} onClick={() => setWrFront(f.key)} style={{ background: selFront === f.key ? RED : "transparent", color: selFront === f.key ? "#fff" : T.soft, border: "1px solid " + T.line, borderRadius: 6, padding: "0 7px", fontSize: 12, fontWeight: 700 }}>{VSHORT[f.key] || f.name}</button>)}</div>
            {ASSETS.map((A) => {
              const have = A.ok(c); const used = R.assets.includes(A.id);
              return <Row key={A.id} label={A.n(c)} sub={(have ? "" : "Not available to you. ") + (A.blame ? "Other nations will condemn it." : "Nobody will blame you for this one.") + (used ? " Already used in this war." : "")} right={used ? "Used" : "Deploy"} onClick={() => warRoomAct("asset", A.id, selFront)} disabled={!have || used || !selFront || (A.id === "strike" && !boss)} tone={A.blame ? RED : null} />;
            })}
          </>
        )}

        {warTab === "logistics" && (
          <>
            <p style={{ color: T.soft, fontFamily: SERIF }} className="text-sm mt-2">An army is supplied from somewhere. Cut the route and the army starves in weeks. {R.road ? R.road.n + (R.road.owner === "us" ? " is yours: every front eats better." : R.road.owner === "them" ? " is theirs: every front feels it." : " runs through the " + ((R.fronts[R.road.front] || {}).site || "front") + " front, and nobody holds it yet. Push that line past 65 to take it.") : ""}</p>
            {foes.map((f) => {
              const F = R.fronts[f.key]; const rt = R.routes[f.key] || {}; const ms = mine(f.key);
              const avg = ms.length ? Math.round(ms.reduce((s2, a) => s2 + a.supply, 0) / ms.length) : 0;
              return (
                <div key={f.key} style={{ background: T.panel2, border: "1px solid " + (rt.cut ? RED : T.line), borderRadius: 10 }} className="p-3 mt-2 sl-route">
                  <pre style={{ fontFamily: "ui-monospace, monospace", fontSize: 12, lineHeight: 1.3, color: T.soft, margin: 0 }}>{roomShort(c, c.village).toUpperCase() + "\n  │ supply route" + (rt.cut ? "  ✖ CUT (" + rt.cut + " months)" : "") + "\n  ▼\n" + (rt.depot || "the depot").replace(/^the /, "").toUpperCase() + "   secure " + Math.round(rt.secure || 0) + "%\n  │\n  ▼\n" + (ms.map((a) => a.n.toUpperCase()).join(", ") || "NO ARMY") + "   supply " + avg + "%\n  │\n  ▼\n" + F.site.replace(/^the /, "").toUpperCase() + " FRONT"}</pre>
                  {boss && (
                    <div className="flex gap-1.5 flex-wrap mt-2">
                      {[["protect", "Protect the route"], ["reroute", "Establish another route (60k)"], ["airlift", c.summon ? "Carry supplies by summons (20k)" : "Airlift by scroll (50k)"], ["raid", "Capture enemy logistics"]].map(([k2, n2]) => <button key={k2} onClick={() => warRoomAct("route", f.key, k2)} style={{ background: "transparent", color: T.soft, border: "1px solid " + T.line, borderRadius: 6 }} className="px-2 py-1 text-xs font-semibold">{n2}</button>)}
                      <button onClick={() => warRoomAct("order", f.key, "withdraw")} style={{ background: "transparent", color: T.soft, border: "1px solid " + T.line, borderRadius: 6 }} className="px-2 py-1 text-xs font-semibold">Retreat</button>
                      {F.terrain === "River" && <button onClick={() => warRoomAct("route", f.key, "bridge")} style={{ background: "transparent", color: RED, border: "1px solid " + RED + "66", borderRadius: 6 }} className="px-2 py-1 text-xs font-semibold">{F.infra.bridge === false ? "Rebuild the bridge (50k)" : "Destroy the bridge"}</button>}
                      {!F.infra.medical && <button onClick={() => warRoomAct("route", f.key, "medical")} style={{ background: "transparent", color: T.soft, border: "1px solid " + T.line, borderRadius: 6 }} className="px-2 py-1 text-xs font-semibold">Build a medical station (80k)</button>}
                    </div>
                  )}
                </div>
              );
            })}
          </>
        )}
        {warTab === "politics" && (
          <>
            <H col={RED}>SUPPORT FOR THE WAR · APPROVAL {approvalOf(R)}%</H>
            {[["council", "Council"], ["daimyo", "Daimyo"], ["military", "Military"], ["civilian", "Civilians"], ["clan", "The clans"]].map(([k2, n2]) => <PolBar key={k2} k={k2} n={n2} />)}
            <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12, marginTop: 4 }}>You can win every battle and still lose the war at home.{R.govPeace ? " Your own government has asked for negotiations." : ""}{R.refuse && R.clock <= R.refuse ? " The military is refusing offensives." : ""}{R.weak ? " You are negotiating from weakness." : ""}</div>
            <H col={RED}>WAR EXHAUSTION {Math.round(R.exhaust)}%</H>
            {[[20, "The papers criticise the war"], [40, "Families protest conscription"], [60, "The council demands a peace proposal"], [80, "The military refuses another offensive"], [95, "National crisis"]].map(([t2, n2]) => <div key={t2} style={{ color: R.exThr.includes(t2) ? RED: T.dim, fontSize: 12 }}>{R.exThr.includes(t2) ? "●": "○"} {t2}%: {n2}</div>)}
            <H col={RED}>RULES OF ENGAGEMENT</H>
            {ROE_RULES.map(([k2, n2]) => <button key={k2} onClick={() => warRoomAct("roe", k2)} disabled={!boss} className="flex items-center gap-2 mb-1 sl-roe" style={{ color: T.soft, fontSize: 12.5 }}><span style={{ width: 16, height: 16, border: "1px solid " + T.line, borderRadius: 3, display: "inline-flex", alignItems: "center", justifyContent: "center", color: T.good }}>{R.roe[k2] ? "✓" : ""}</span>{n2}</button>)}
            <div style={{ color: T.dim, fontSize: 12 }}>Your commanders can break these. So can you. Tetsu keeps count.{R.enemyCrimes ? " The enemy has broken them " + R.enemyCrimes + " time" + (R.enemyCrimes === 1 ? "" : "s") + "." : ""}</div>
            {(R.councilLog || []).length > 0 && <H col={RED}>COUNCIL DECISION</H>}
            {(R.councilLog || []).slice().reverse().map((x, i2) => <div key={i2} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12 }}>{x.y}: {COUNCIL_OPTS[x.choice]}{x.agreed.length ? ", as " + joinList(x.agreed) + " advised" : ", against every adviser"}.</div>)}
          </>
        )}
        {warTab === "occupation" && Object.entries(R.occ || {}).map(([k, O2]) => (
          <div key={k} style={{ background: T.panel2, border: "1px solid " + (O2.mode ? T.line : T.gold), borderRadius: 10 }} className="p-3 mt-2">
            <div style={{ fontFamily: SERIF, fontSize: 14.5 }} className="font-bold">OCCUPATION · {O2.land}</div>
            <div style={{ color: T.dim, fontSize: 12 }}>Since {O2.since}{O2.mode ? " · " + OCC_MODES[O2.mode].n : " · undecided"}</div>
            {[["Control", O2.control, T.good], ["Resistance", O2.resist, RED]].map(([n2, v2, col]) => <div key={n2} className="flex items-center gap-2 mt-1"><span style={{ minWidth: 80, color: T.dim, fontSize: 12 }}>{n2}</span><div style={{ flex: 1 }}><Bar v={v2} col={col} h={5} /></div><b style={{ fontSize: 12 }}>{Math.round(v2)}</b></div>)}
            {Object.entries(OCC_MODES).map(([m2, M2]) => <Row key={m2} label={M2.n} sub={M2.d} right={O2.mode === m2 ? "Current" : "Choose"} onClick={() => warRoomAct("occ", k, m2)} disabled={!boss || O2.mode === m2} tone={O2.mode === m2 ? T.good : null} />)}
          </div>
        ))}
        {warTab === "command" && (() => {
          const C = c.command || {}; const dct = commandDoctrine(C);
          return (
            <>
              <H col={RED}>YOUR COMMAND</H>
              {!C.wars && <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12.5 }}>You have not commanded a war. The record starts the first time you do.</div>}
              {C.wars > 0 && (
                <div className="grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))" }}>
                  {[["Wars commanded", C.wars], ["Battles", C.battles || 0], ["Victories", C.wins || 0], ["Defeats", C.defeats || 0], ["Peace settlements", C.peaces || 0], ["Generals lost", C.lost || 0], ["Major operations", C.ops || 0], ["Operations won", C.opsWon || 0]].map(([k2, v2]) => <div key={k2} style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: 10, padding: "7px 10px" }}><div style={{ fontFamily: SERIF, fontSize: 18, lineHeight: 1 }} className="font-bold">{v2}</div><div style={{ color: T.dim, fontSize: 12, letterSpacing: ".06em", marginTop: 2 }}>{k2.toUpperCase()}</div></div>)}
                </div>
              )}
              {dct && <div style={{ ...glass(T.gold), marginTop: 10 }} className="p-3"><div style={{ color: T.gold, fontSize: 12, letterSpacing: ".22em" }} className="font-bold">YOUR DOCTRINE</div><div style={{ fontFamily: SERIF, fontSize: 19 }} className="font-bold">{dct.n}</div><div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }}>It {dct.d}. Nobody chose the name. It comes from how you actually fight, and it is what historians will call it.</div></div>}
              {C.wars > 0 && !dct && <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12, marginTop: 8 }}>Command long enough and your way of fighting will earn a name.</div>}
            </>
          );
        })()}
        {warTab === "peace" && foes.map((f) => {
          const F = R.fronts[f.key] || { line: 50 };
          const sel = peaceSel[f.key] || [];
          const odds = peaceOdds(c, f.key, sel);
          const toggle = (id) => setPeaceSel((m) => { const cur = m[f.key] || []; const T2 = PEACE_TERMS.find((x) => x.id === id); let nx = cur.includes(id) ? cur.filter((x) => x !== id) : cur.filter((x) => !(T2.not || []).includes(x)).concat([id]); return { ...m, [f.key]: nx }; });
          return (
            <div key={f.key} style={{ background: T.panel2, border: "1px solid " + (R.offers[f.key] ? T.gold : T.line), borderRadius: 10 }} className="p-3 mt-2">
              <div className="flex justify-between items-baseline gap-2"><span style={{ fontFamily: SERIF, fontSize: 14.5 }} className="font-bold">PEACE CONFERENCE · {f.name}</span>{R.offers[f.key] && <span style={{ color: T.gold, fontSize: 12, letterSpacing: ".16em" }} className="font-bold">THEY ASKED FOR TALKS</span>}</div>
              <div style={{ color: T.dim, fontSize: 12 }}>Line {F.line} · their will {Math.round(foeWill(f))}{R.mediated ? " · the Iron Scales is mediating" : ""}</div>
              {["Territory", "Resources", "Military", "Political", "Humanitarian"].map((g) => (
                <div key={g} className="mt-1.5">
                  <span style={{ color: T.dim, fontSize: 12, letterSpacing: ".16em", marginRight: 6 }} className="font-bold">{g.toUpperCase()}</span>
                  {PEACE_TERMS.filter((t2) => t2.g === g && (!t2.village || f.kind === "village")).map((t2) => { const ok = (!t2.need || t2.need(F)) && !(R.weak && WEAK_BARRED.includes(t2.id)); const on = sel.includes(t2.id); return <button key={t2.id} onClick={() => ok && toggle(t2.id)} title={ok ? "" : "Needs " + t2.needTxt} style={{ background: on ? T.gold : "transparent", color: on ? "#0b0d11" : ok ? T.soft : T.dim, border: "1px solid " + (on ? T.gold : T.line), borderRadius: 99, padding: "0 8px", fontSize: 12, fontWeight: 700, margin: "2px 3px 0 0", opacity: ok ? 1 : .5 }}>{t2.n}</button>; })}
                </div>
              ))}
              <div className="flex items-center gap-2 mt-2"><span style={{ color: T.dim, fontSize: 12, letterSpacing: ".12em", minWidth: 110 }}>WILL THEY SIGN</span><div style={{ flex: 1 }}><Bar v={odds} col={odds >= 60 ? T.good : odds >= 35 ? T.gold : RED} h={6} /></div><b style={{ fontSize: 12 }}>{odds}%</b></div>
              <Row label="Put the terms on the table" sub={boss ? "If they sign, they are out of the war on these terms. If they walk out, the war goes on and they are angrier." : pv ? "Only the head of the clan can make peace." : "Only the Kage can sign a peace."} right="Propose" onClick={() => warRoomAct("peace", f.key, sel)} disabled={!boss} tone={T.gold} />
            </div>
          );
        })}

        {warTab === "part" && (() => {
          const did = R.part === R.month;
          const Fk = selFront;
          return (
            <>
              <p style={{ color: T.soft, fontFamily: SERIF }} className="text-sm mt-2">{{ kage: "You command the whole war. Your part is the orders, the plans and the peace. Everything else in this room is yours to decide.", anbu: "You run special operations behind their lines.", arbiter: "You command neither side. You deal with what they both do.", jonin: "You command a company on one front.", chunin: "You lead a squad on one front.", genin: "You are one soldier on one front. It matters more than it feels like it does." }[role]}</p>
              {role !== "kage" && <div className="flex gap-1 flex-wrap my-2"><span style={{ color: T.dim, fontSize: 12 }}>Front:</span>{foes.map((f) => <button key={f.key} onClick={() => setWrFront(f.key)} style={{ background: Fk === f.key ? RED : "transparent", color: Fk === f.key ? "#fff" : T.soft, border: "1px solid " + T.line, borderRadius: 6, padding: "0 7px", fontSize: 12, fontWeight: 700 }}>{VSHORT[f.key] || f.name}</button>)}</div>}
              {did && role !== "kage" && <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12 }}>You have done your part this month. Continue the war to do more.</div>}
              {["genin", "chunin", "jonin"].includes(role) && <Row label={role === "genin" ? "Fight on the line" : role === "chunin" ? "Lead your squad" : "Command a company"} sub={"At " + ((R.fronts[Fk] || {}).site || "the front") + ". You might move the line. You might not come back whole."} right="Go" onClick={() => warRoomAct("role", "line", Fk)} disabled={did || !Fk} tone={RED} />}
              {role === "anbu" && [["sabotage", "Sabotage their supply", "Burn a depot behind their lines."], ["assassinate", "Assassinate a commander", "Reach the person running their army."], ["intel", "Raid a signals post", "Come back knowing their order of battle."]].map(([k3, n3, d3]) => <Row key={k3} label={n3} sub={d3} right="Go" onClick={() => warRoomAct("role", k3, Fk)} disabled={did || !Fk} tone={RED} />)}
              {role === "arbiter" && [["inquiry", "Open a war-crimes inquiry", (R.crimes ? "There is something to investigate. " : "Nothing obvious has been done yet. ") + "Both sides will hate it."], ["mediate", "Offer Tetsu as the place to talk", "Any peace becomes easier to sign."]].map(([k3, n3, d3]) => <Row key={k3} label={n3} sub={d3} right="Do it" onClick={() => warRoomAct("role", k3, Fk)} disabled={did || (k3 === "mediate" && R.mediated)} />)}
            </>
          );
        })()}
        <button onClick={() => { setMapMode("war"); setModal("map"); }} style={{ color: T.dim, fontSize: 12 }} className="mt-3">The world map, at war {"→"}</button>
      </Modal>
    );
  })());
}

export function spoilsModal(game) {
  const { modal, c, setModal, resolveSpoils } = game;
  return (modal === "spoils" && c.spoils && (
    <Modal title="THE FIELD IS YOURS" accent={T.gold} onClose={() => setModal(null)}>
      <p style={{ fontFamily: SERIF, color: T.soft }} className="text-sm mb-4">
        {c.spoils.war} is over, and you have beaten the {c.spoils.clan}{(c.spoils.n || 1) > 1 ? " for the " + (c.spoils.n === 2 ? "second" : "third") + " time" : ""}. {c.spoils.leader}, the head of their clan, is your prisoner. Everybody is waiting to hear what you will do.{(c.spoils.n || 1) >= 3 ? " They are weak enough now that you could end the clan, if that is what you want. You will find it under Clan Relations." : ""}
      </p>
      <Row label={"Execute " + c.spoils.leader} sub="In front of both clans. They will choose a new head, and they will not forget it." right="+18 infamy" onClick={() => resolveSpoils("execute")} tone={T.blood} />
      <Row label={"Make " + c.spoils.leader + " tell you where the money is"} sub="It takes eleven days, and it is torture. People will hear about it." right="+¥120k to 320k" onClick={() => resolveSpoils("torture")} tone={T.blood + "88"} />
      <Row label={"Have the " + c.spoils.clan + " serve you"} sub="They keep their houses, and fight for you from now on." right="Ally + fighters" onClick={() => resolveSpoils("absorb")} tone={T.gold} />
      <Row label="Let them walk" sub="You ask for nothing. Some of your own people will say that you have wasted the war." right="+16 standing" onClick={() => resolveSpoils("spare")} />
    </Modal>
  ));
}

export function fieldModal(game) {
  const { modal, c, fieldUi, setModal, pw } = game;
  return (modal === "field" && c.field && c.alive !== false && (() => {
    const F = c.field;
    const close = () => { if (F.done) fieldUi("close"); else setModal(null); };
    const side = (lbl, name, sub, men, men0, mor, col) => (
      <div style={{ background: T.panel2, border: "1px solid " + col + "66", borderRadius: 10 }} className="p-3">
        <div style={{ color: col, fontSize: 12, letterSpacing: ".2em" }} className="font-bold mb-1">{lbl}</div>
        <div className="text-sm font-bold" style={{ lineHeight: 1.2 }}>{name}</div>
        <div style={{ color: T.dim, fontSize: 12 }} className="mb-2">{sub}</div>
        <div className="flex justify-between" style={{ fontSize: 12, color: T.dim }}><span>Fighting</span><b style={{ color: T.text }}>{men.toLocaleString()} / {men0.toLocaleString()}</b></div>
        <Bar v={men} max={men0} col={col} h={6} />
        <div className="flex justify-between mt-1.5" style={{ fontSize: 12, color: T.dim }}><span>Morale</span><b style={{ color: mor >= 50 ? T.good : mor >= 25 ? T.gold : T.bad }}>{mor}</b></div>
        <Bar v={mor} max={100} col={mor >= 50 ? T.good : mor >= 25 ? T.gold : T.bad} h={4} />
      </div>
    );
    return (
      <Modal wide title={"FIELD COMMAND · " + F.site.toUpperCase()} accent={T.gold} onClose={close}>
        <div className="grid grid-cols-2 gap-2 mb-3 sl-field">
          {side("YOUR " + F.size.toUpperCase(), F.unit, "Wings: " + joinList(F.lt), F.men, F.men0, F.mor, T.good)}
          {side("AGAINST YOU", cap(F.foeName), "Under " + F.cmdr.name + ", " + F.cmdr.title, F.fmen, F.fmen0, F.fmor, T.blood)}
        </div>
        {!F.done && (
          <>
            <div style={{ ...glass(T.gold) }} className="p-3 mb-3 sl-field-read">
              <div style={{ color: T.gold, fontSize: 12, letterSpacing: ".22em" }} className="font-bold mb-1">ROUND {F.round + 1} OF {F.max} {"·"} YOUR SCOUTS' READ</div>
              <div style={{ fontFamily: SERIF, fontSize: 13.5, color: T.soft }}>{F.tell}</div>
              <div style={{ color: T.dim, fontSize: 12 }} className="mt-1.5">
                It looks like {FIELD_STANCE[F.shown]}, and your scouts are about {F.sure}% sure. {F.cmdr.name} {FIELD_STYLE_WORD[F.trait] || "has no pattern you know of"}{F.lastOrd ? ", and saw what you did last time" : ""}.
              </div>
            </div>
            {Object.entries(FIELD_ORDERS).map(([k, o]) => (
              <Row key={k} label={o.n} sub={o.d} right={k === F.lastOrd ? "Again" : "Order"} onClick={() => fieldUi("order", k)} tone={T.gold} />
            ))}
            <Row label="Lead from the front" sub={"Go into their line yourself. The stronger you are the more it does (power " + grade(pw) + "), and it costs you health either way."} right="You" onClick={() => fieldUi("order", "front")} tone={T.blood} />
            <Row label={"Go after " + F.cmdr.name} sub={F.dueled ? "You already went after them in this battle." : "A real fight in the middle of the battle. Win and their line wavers. Lose and yours does."}
              right={F.cmdr.id && NAMED[F.cmdr.id] ? "Lvl " + grade(lvlOf(c, F.cmdr.id)) : "Duel"} onClick={() => fieldUi("duel")} disabled={!!F.dueled} tone={T.epic} />
            <Row label="Fall back" sub="Save what you have left. The front gives up a little ground." right="Withdraw" onClick={() => fieldUi("order", "fallback")} />
          </>
        )}
        {F.done && (
          <div style={{ ...glass(F.dm > 0 ? T.gold : T.blood) }} className="p-4 mb-3 sl-field-done">
            <div style={{ color: F.dm > 0 ? T.gold : F.dm < 0 ? T.bad : T.soft, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mb-1">{FIELD_OUT[F.done]}</div>
            <div style={{ fontFamily: SERIF, fontSize: 13.5, color: T.soft }}>{(F.log.find((x) => x.k === "e" || x.k === "b" || x.k === "n") || F.log[0]).t}</div>
            <div style={{ color: T.dim, fontSize: 12 }} className="mt-2">
              {F.dm > 0 ? "Momentum +" + F.dm + "%" : F.dm < 0 ? "Momentum " + F.dm + "%" : "The front did not move"}
              {c.fieldRec ? " · your field record: " + c.fieldRec.won + " won, " + c.fieldRec.lost + " lost" + (c.fieldRec.drawn ? ", " + c.fieldRec.drawn + " even" : "") : ""}
            </div>
            <button onClick={close} style={{ background: T.gold, color: "#0b0d11", borderRadius: 8 }} className="w-full py-2.5 mt-3 font-bold text-sm">Back to the war</button>
          </div>
        )}
        <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mb-1.5 mt-1">THE BATTLE SO FAR</div>
        {F.log.slice(0, 8).map((x, i) => (
          <div key={i} style={{ fontFamily: SERIF, fontSize: 12, color: x.k === "g" || x.k === "e" ? T.good : x.k === "b" ? T.bad : T.soft, borderLeft: "2px solid " + T.line, paddingLeft: 8 }} className="mb-1.5">{x.t}</div>
        ))}
      </Modal>
    );
  })());
}
