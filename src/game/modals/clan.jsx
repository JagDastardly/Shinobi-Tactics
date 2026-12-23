/* Your own clan: the land it stands on, the blood that runs in it, and who carries the name */
import React, { useEffect, useRef, useState } from "react";
import { FS, SERIF, T } from "../core/theme.js";
import { STAT_KEYS, money } from "../core/helpers.js";
import { grade } from "../core/grades.js";
import { common } from "../core/growth.js";
import { BLOOD_COLOURS, CRESTS, GROW, IRISES, POWER_ROLES, PRICES, WAYS } from "../data/blood.js";
import { PLOT, ROOMS, WORKS, costOf, houseWord, levelOf, levels } from "../data/house.js";
import { ROLES } from "../data/skillRoles.js";
import { bornClan } from "../clans/ladder.js";
import { KG_KINDS, kgFormName, kgMoves, kgStageName } from "../clans/founding.js";
import { FOUND_COST, buildBlock, callingBlock, canFound, foundNeeds, freeWorks, growBlock, growCost, landBlock, mixWith } from "../systems/clan.js";
import { repairCost } from "../clans/realm.js";
import { cap } from "../world/kagelines.js";
import { AH } from "../world/calendar.js";
import { ON, glass } from "../ui/art.jsx";
import { CompoundMap, Crest } from "../ui/compoundArt.jsx";
import { drawIris } from "../ui/eyeArt.js";
import { Modal, Row } from "../ui/pieces.jsx";

const STAT = Object.fromEntries(STAT_KEYS);
const Lab = ({ t, s }) => <div className="gf-lab"><b style={{ color: T.text }}>{t}</b>{s && <span style={{ color: T.dim }}>{s}</span>}</div>;
export function Iris({ p, col, size }) { const cv = useRef(null); const n = size || 64; useEffect(() => { const x = cv.current && cv.current.getContext("2d"); if (!x) return; x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, n, n); drawIris(x, n / 2, n / 2, n / 2 - 2, { k: "own", p, c: col }, 0); }, [p, col, n]); return <canvas ref={cv} width={n * 2} height={n * 2} style={{ width: n, height: n, display: "block" }} aria-hidden />; }

/* the land, and one building at a time */
export function Compound({ game }) {
  const { c, landAct, accent } = game; const [sel, setSel] = useState("hearth"); const h = c.house, mc = c.myClan, col = mc ? mc.kg.colour : accent;
  if (!h) { const no = landBlock(c); return <div className="cp-none" style={{ ...glass(T.gold) }}><CompoundMap rooms={{}} col={col} sel={null} onSel={() => {}} /><div className="p-4"><p style={{ fontFamily: SERIF, color: T.soft }}>You were born to nobody in particular. No walls, no elders, no scroll in a locked room. There is a piece of land for sale behind the tannery. Everything a clan has, somebody once had to build.</p><button className="tc-go" data-do="land" disabled={!!no} onClick={() => landAct("buy")} style={{ background: no ? T.panel2 : T.gold, color: no ? T.dim : ON(), marginTop: 12 }}>{no || "Buy it for " + money(PLOT)}</button></div></div>; }
  const l = levelOf(c, sel), R = ROOMS[sel], no = buildBlock(c, sel), free = freeWorks(c);
  return <div>
    <CompoundMap rooms={h.rooms} hurt={h.hurt} col={col} crest={mc && mc.crest} sel={sel} onSel={setSel} name={mc ? mc.name : null} />
    <p style={{ color: T.soft, fontFamily: SERIF, margin: "10px 2px" }}>{houseWord(levels(c))} {free ? "You have " + free + " work" + (free === 1 ? "" : "s") + " already paid for." : (h.own || c.clanHeadIsYou || !bornClan(c) ? (h.gen || 0) + " of " + WORKS + " works done in your lifetime." : "The elders say what gets built, until you are a War Captain.")}</p>
    <div className="cp-chips" role="group" aria-label="Buildings">{Object.keys(ROOMS).map((id) => { const n = levelOf(c, id), on = sel === id; return <button key={id} aria-pressed={on} data-pick={id} onClick={() => setSel(id)} style={{ background: on ? accent + "2b" : T.panel, border: "1px solid " + (on ? accent : T.line), color: T.text }}><span>{ROOMS[id].n.replace(/^The /, "")}</span><span className="tr-pips" aria-label={"level " + n}>{[0, 1, 2].map((i) => <i key={i} style={{ background: i < n ? T.gold : "transparent", borderColor: T.gold }} />)}</span></button>; })}</div>
    <div className="cp-room" style={{ background: T.panel, border: "1px solid " + T.line }}><b style={{ fontFamily: SERIF, fontSize: 19 }}>{R.n}</b><p style={{ fontFamily: SERIF, color: T.soft }}>{R.d}</p>
      <ol>{R.say.map((t, i) => <li key={i} style={{ color: i < l ? T.text : i === l ? T.soft : T.dim }}><i style={{ background: i < l ? T.gold : "transparent", borderColor: T.gold }} />{t}</li>)}</ol>
      {(h.hurt || {})[sel] && <button className="tc-go" data-do="repair" disabled={c.ryo < repairCost(c, sel)} onClick={() => landAct("repair", sel)} style={{ background: T.gold, color: ON(), marginBottom: 8 }}>{"It was burned in " + h.hurt[sel] + ". Repair it · " + money(repairCost(c, sel))}{c.ryo < repairCost(c, sel) && <span>You cannot pay for it</span>}</button>}{l < 3 && !(h.hurt || {})[sel] && <button className="tc-go" data-do="build" disabled={!!no} onClick={() => landAct("build", sel)} style={{ background: no ? T.panel2 : accent, color: no ? T.dim : ON() }}>{(l ? "Rebuild it" : "Build it") + (free ? ", already paid for" : " · " + money(costOf(c, sel)))}{no && <span>{no}</span>}</button>}</div>
  </div>;
}

/* everything about a bloodline that is decided once */
function Design({ game }) {
  const { c, foundClan } = game; const [d, set] = useState({ name: "", blood: "", kind: "dojutsu", power: "read", good: ["gen", "nin"], crest: "moon", colour: BLOOD_COLOURS[0], iris: "petal" }); const put = (p) => set({ ...d, ...p }); const kind = KG_KINDS.find((k) => k.id === d.kind), power = kind.powers.find((p) => p.id === d.power) || kind.powers[0], ok = canFound(c), full = d.good.length === 2;
  const inp = { background: T.ink, border: "1px solid " + T.line, color: T.text, fontFamily: SERIF }, pick = (on) => ({ background: on ? d.colour + "2e" : T.panel, border: "1px solid " + (on ? d.colour : T.line), color: T.text }); const name = d.name.trim() || "clan";
  return <div className="cp-design" data-design>
    <div className="cp-seal" style={{ ...glass(d.colour) }}><Crest id={d.crest} col={d.colour} size={78} />{kind.dojutsu && <Iris p={d.iris} col={d.colour} size={78} />}<div><b style={{ fontFamily: SERIF, fontSize: 24, lineHeight: 1.1 }}>The {name === "clan" ? "clan with no name yet" : name}</b><p style={{ color: T.soft, fontFamily: SERIF }}>{d.blood.trim() || "Its blood"} {power.n}. Good at {d.good.map((k) => STAT[k].toLowerCase()).join(" and ") || "nothing yet"}.</p></div></div>
    <Lab t="1. The name" /><div className="cp-names"><input value={d.name} maxLength={24} onChange={(e) => put({ name: e.target.value })} placeholder="Clan name, such as Kagemori" aria-label="Clan name" style={inp} /><input value={d.blood} maxLength={28} onChange={(e) => put({ blood: e.target.value })} placeholder="What the blood is called" aria-label="Name of the bloodline" style={inp} /></div>
    <Lab t="2. What it is" /><div className="cp-grid">{KG_KINDS.map((k) => <button key={k.id} data-kind={k.id} aria-pressed={d.kind === k.id} onClick={() => put({ kind: k.id, power: k.powers[0].id })} style={pick(d.kind === k.id)}><b>{k.n}</b><span style={{ color: T.soft }}>{k.d}</span></button>)}</div>
    <Lab t="3. What it does, and what it asks" s="The more it asks, the more it does." /><div className="cp-grid">{kind.powers.map((p) => <button key={p.id} data-power={p.id} aria-pressed={d.power === p.id} onClick={() => put({ power: p.id })} style={pick(d.power === p.id)}><b>{cap(p.n)}</b><span style={{ color: T.gold }}>In a fight it {(POWER_ROLES[p.id] || []).map((r) => ROLES[r].t).join(" and ")}{p.eff === "burn" ? " and burns" : ""}</span><span style={{ color: T.soft }}>{PRICES[p.cost].d}</span></button>)}</div>
    <Lab t="4. What the family is good at" s="Two skills. Every child is born with this, and it grows for three generations." /><div className="cp-chips">{STAT_KEYS.map(([k, l]) => { const on = d.good.includes(k); return <button key={k} data-good={k} aria-pressed={on} onClick={() => put({ good: on ? d.good.filter((q) => q !== k) : d.good.concat([k]).slice(-2) })} style={pick(on)}>{l}</button>; })}</div>
    <Lab t="5. How it looks" /><div className="cp-looks"><div className="lk-dots" role="radiogroup" aria-label="Clan colour">{BLOOD_COLOURS.map((h) => <button key={h} role="radio" aria-checked={d.colour === h} aria-label={"Colour " + (BLOOD_COLOURS.indexOf(h) + 1)} onClick={() => put({ colour: h })} style={{ background: h, boxShadow: d.colour === h ? "0 0 0 2px " + T.bg + ", 0 0 0 4px " + T.text : "none" }} />)}</div><div className="cp-crests">{Object.keys(CRESTS).map((id) => <button key={id} data-crest={id} aria-pressed={d.crest === id} aria-label={CRESTS[id][0]} title={CRESTS[id][0]} onClick={() => put({ crest: id })} style={pick(d.crest === id)}><Crest id={id} col={d.colour} size={46} /></button>)}</div>{kind.dojutsu && <div className="cp-crests">{Object.keys(IRISES).map((id) => <button key={id} data-iris={id} aria-pressed={d.iris === id} aria-label={IRISES[id]} title={IRISES[id]} onClick={() => put({ iris: id })} style={pick(d.iris === id)}><Iris p={id} col={d.colour} size={46} /></button>)}</div>}</div>
    <Lab t="What it still takes" /><ul className="cp-needs">{foundNeeds(c).map(([y, t]) => <li key={t} style={{ color: y ? T.good : T.soft }}><i style={{ background: y ? T.good : "transparent", borderColor: y ? T.good : T.dim }} />{t}</li>)}</ul>
    <p style={{ color: T.dim, fontSize: 13 }}>None of this can be changed afterwards. Founding a clan does not make you strong. It means that your grandchildren will not have to start where you did.</p>
    <button className="tc-go" data-do="found" disabled={!ok || !full || c.actions < 1} onClick={() => foundClan({ ...d, power: power.id })} style={{ background: ok && full ? d.colour : T.panel2, color: ok && full ? "#fff" : T.dim, marginTop: 12 }}>{!full ? "Choose two skills" : "Found the " + name + " · " + money(FOUND_COST)}</button>
  </div>;
}

function Blood({ game }) {
  const { c, landAct } = game, mc = c.myClan, kg = mc.kg, kind = KG_KINDS.find((k) => k.id === kg.kind) || KG_KINDS[0], power = kind.powers.find((p) => p.id === kg.power) || kind.powers[0], st = kg.stage || 0, no = growBlock(c), done = st >= kind.stages.length - 1, g = common(c);
  return <div><div className="cp-seal" style={{ ...glass(kg.colour) }}><Crest id={mc.crest} col={kg.colour} size={74} />{kind.dojutsu && <Iris p={kg.iris} col={kg.colour} size={74} />}<div><b style={{ fontFamily: SERIF, fontSize: 25, lineHeight: 1.1 }}>{kgFormName(kg)}</b><p style={{ color: T.soft, fontFamily: SERIF }}>It {power.n}. {PRICES[kg.cost].d}</p></div></div>
    <div className="cp-stages">{kind.stages.map((s, i) => <span key={s} style={{ background: i <= st ? kg.colour + "2e" : "transparent", border: "1px solid " + (i === st ? kg.colour : T.line), color: i <= st ? T.text : T.dim }}>{s}{i > 0 && (kg.ways || [])[i - 1] ? <small>{WAYS[kg.ways[i - 1]].n}</small> : null}</span>)}</div>
    <div className="self-kv"><span style={{ color: T.dim }}>Good at</span><span>{(mc.good || []).map((k) => STAT[k]).join(" and ")}</span></div><div className="self-kv"><span style={{ color: T.dim }}>Generations</span><span>{mc.heirs ? mc.heirs + 1 : 1}{g > 0.6 ? ". You still carry what it is to come from nowhere" : g > 0 ? ". It is wearing off" : ". Nobody remembers a time before you"}</span></div><div className="self-kv"><span style={{ color: T.dim }}>Founded</span><span>{AH(mc.founded)}</span></div>
    <Lab t="What the blood can do" /><div className="cp-grid">{kgMoves(kg).map((m, i) => <div key={m.name} className="tr-card" style={{ border: "1px solid " + T.line, borderLeft: "3px solid " + (i <= st ? kg.colour : T.line), background: i <= st ? T.panel : "transparent", color: i <= st ? T.text : T.dim }}><b style={{ fontFamily: SERIF }}>{m.name}</b>{i <= st ? <><span style={{ color: T.soft }}>{m.kind === "heal" ? "Heals " + m.pow : "Power " + m.pow}, {m.cost} chakra. {cap((m.roles || []).map((r) => ROLES[r].t).join(" and "))}.</span>{!c.jutsu.includes(m.name) && <span style={{ color: T.gold }}>Not learned yet. Study it.</span>}</> : <span>Asleep until the blood is {kind.stages[i].toLowerCase()}.</span>}</div>)}</div>
    {!done && <><Lab t={"The next stage: " + kind.stages[st + 1].toLowerCase()} s={"Once in a lifetime. " + growCost(c) + " breakthroughs, and the shrine at level " + (st >= kind.stages.length - 2 ? GROW[2] : GROW[st]).shrine + "."} /><div className="cp-grid">{Object.keys(WAYS).filter((w) => w !== "mixed" || mixWith(c)).map((w) => <button key={w} data-way={w} disabled={!!no} onClick={() => landAct("grow", w)} style={{ background: T.panel, border: "1px solid " + (no ? T.line : kg.colour), color: T.text, opacity: no ? 0.6 : 1 }}><b>{WAYS[w].n}{w === "mixed" ? ", with the " + mixWith(c) : ""}</b><span style={{ color: T.soft }}>{WAYS[w].d}</span></button>)}</div>{no && <p style={{ color: T.gold, fontSize: 13.5, marginTop: 6 }}>{no}.</p>}</>}
    {done && <p style={{ color: T.soft, fontFamily: SERIF, marginTop: 10 }}>{kg.name} is {kgStageName(kg).toLowerCase()}. It took {(kg.ways || []).length} of you to get here.</p>}
  </div>;
}

function People({ game }) {
  const { c, clanAct, CLAN_DOCTRINES } = game, mc = c.myClan, live = (mc.members || []).filter((m) => m.alive), head = c.clanHeads && c.clanHeads[mc.name], once = callingBlock(c), no = c.actions < 1;
  return <div><Row label="Take in new blood" sub={"Orphans, second sons, people with nowhere else. " + money(40000 + live.length * 6000) + ", and they carry your name."} right="Take them in" onClick={() => clanAct("recruit")} disabled={no} /><Row label="Train the young ones yourself" sub="Slow and unglamorous. It is how a clan gets a generation deep." right="Train" onClick={() => clanAct("train")} disabled={no} /><Row label="Raise a War Captain" sub="Somebody has to be able to lead them when you are not there." right="Promote" onClick={() => clanAct("captain")} disabled={no} /><Row label="Arrange a marriage between clans" sub={"Two families tied together." + ((mc.ties || []).length ? " Tied to " + mc.ties.join(", ") + "." : "")} right="Arrange" onClick={() => clanAct("marry")} disabled={no} /><Row label="Strike a name off the roll" sub="It costs you standing, and they know where you live." right="Exile" onClick={() => clanAct("exile")} disabled={no} tone={T.blood} />
    <Lab t="What the clan is for" s={once ? "You have said, and that is that. Whoever comes next may say otherwise." : "Said once in a lifetime. It counts every year."} />{CLAN_DOCTRINES.map((d) => <Row key={d.id} label={d.n} sub={d.d} right={mc.doctrine === d.id ? "Yours" : d.e} onClick={() => clanAct("doctrine", d.id)} disabled={no || !!once || mc.doctrine === d.id} tone={mc.doctrine === d.id ? mc.kg.colour : null} />)}
    <Lab t={live.length + " carry the name"} s={"Head of the clan: " + (head === c.name || !head ? "you" : head) + (mc.regent && head !== c.name ? ", until you are thirty" : "")} />{live.slice(0, 12).map((m, i) => <div key={i} className="self-kv"><span>{m.role === "Clan Head" && head === c.name ? c.name : m.name}</span><span style={{ color: T.dim }}>{m.role}, {grade(m.pw || 20)}</span></div>)}
  </div>;
}

function ClanPage({ game }) {
  const { c, setModal, accent } = game, mc = c.myClan; const [tab, setTab] = useState("land"); const tabs = mc ? [["land", "The compound"], ["blood", "The blood"], ["people", "The people"]] : [["land", "Your land"], ["found", "Found a clan"]]; const cur = tabs.some((t) => t[0] === tab) ? tab : tabs[0][0];
  return <Modal wide title={mc ? "THE " + mc.name.toUpperCase() : c.house ? "YOUR LAND" : "LAND OF YOUR OWN"} accent={mc ? mc.kg.colour : accent} onClose={() => setModal(null)}>
    <div className="ar-tabs" role="tablist" aria-label="Your clan">{tabs.map(([k, n]) => <button key={k} role="tab" data-clan-tab={k} aria-selected={cur === k} onClick={() => setTab(k)} style={{ color: cur === k ? T.text : T.soft, background: cur === k ? accent + "2e" : "transparent", border: "1px solid " + (cur === k ? accent : T.line), fontSize: FS(12.5, 13) }}>{n}</button>)}</div>
    {cur === "land" ? <Compound game={game} /> : cur === "found" ? <Design game={game} /> : cur === "blood" ? <Blood game={game} /> : <People game={game} />}
  </Modal>;
}
export function clanModal(game) {
  const { modal, c, setModal, accent } = game; if (!c) return null; if (modal === "myclan" && !bornClan(c)) return <ClanPage game={game} />;
  return modal === "compound" && c.house ? <Modal wide title={"THE " + c.clan.toUpperCase() + " COMPOUND"} accent={accent} onClose={() => setModal("myclan")}><Compound game={game} /></Modal> : null;
}
