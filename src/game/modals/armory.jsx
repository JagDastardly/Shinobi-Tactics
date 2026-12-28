/* The armory: what you wear, what is in the bag, the workbench, and what it is all made of */
import React from "react";
import { SERIF, T } from "../core/theme.js";
import { gearOne, money } from "../core/helpers.js";
import { GEAR_PERKS, SLOTS, STAT_SHORT } from "../data/gear.js";
import { MATERIALS } from "../data/materials.js";
import { BAG_MAX, Q_NAME, RECIPES, breakDown, canMake, canPay, make, sellPrice, takeOff, temper, temperCost, wear, benchCost } from "../systems/craft.js";
import { P } from "../core/helpers.js";
import { Chip } from "../ui/art.jsx";
import { Modal, Sure } from "../ui/pieces.jsx";

export const Q_COL = () => ({ worn: T.dim, plain: T.soft, fine: T.good, master: T.epic, legend: T.gold });
export const statLine = (it) => Object.keys(it.v || {}).map((k) => { const n = gearOne(it, k); return (n > 0 ? "+" : "−") + Math.abs(n) + " " + (STAT_SHORT[k] || k); }).join(", ");
/* what changes if you put it on instead */
const diff = (it, now) => [...new Set(Object.keys(it.v || {}).concat(Object.keys((now && now.v) || {})))].map((k) => [k, gearOne(it, k) - gearOne(now, k)]).filter((x) => x[1]);

export function Piece({ it, now, children }) {
  const q = it.q || "plain"; const col = it.legend ? T.gold : Q_COL()[q];
  return (
    <div className="ar-piece" style={{ background: T.panel, border: "1px solid " + col + "55", borderLeft: "3px solid " + col }}>
      <div className="ar-top"><b style={{ color: T.text }}>{it.n}</b><span style={{ color: col }}>{it.legend && q === "plain" ? "One of a kind" : Q_NAME[q]}</span></div>
      <div style={{ color: T.soft }} className="ar-stat">{statLine(it) || it.d}</div>
      {it.perk && <div className="ar-stat" style={{ color: T.gold }}>{GEAR_PERKS[it.perk]}</div>}
      {now !== undefined && diff(it, now).length > 0 && <div className="ar-stat">{diff(it, now).map(([k, n]) => <span key={k} style={{ color: n > 0 ? T.good : T.bad, marginRight: 9 }}>{(n > 0 ? "+" : "−") + Math.abs(n)} {STAT_SHORT[k] || k}</span>)}<span style={{ color: T.dim }}>against what you have on</span></div>}
      {it.from && <div className="ar-stat" style={{ color: T.dim, fontFamily: SERIF }}>From {it.from}.</div>}
      {children && <div className="ar-acts">{children}</div>}
    </div>
  );
}
const B = ({ on, off, children, tone, sure }) => { const Tag = sure ? Sure : "button"; return <Tag {...(sure ? { onSure: on, ask: sure } : { onClick: on })} disabled={off} className="ar-b" style={{ background: T.panel2, border: "1px solid " + (off ? T.line : (tone || T.gold) + "88"), color: off ? T.dim : T.text }}>{children}</Tag>; };
export const Need = ({ c, r }) => <span className="ar-need">{Object.entries(r.need || {}).map(([k, n]) => { const have = (c.mats || {})[k] || 0; return <Chip key={k} col={have >= n ? T.good : T.bad}>{MATERIALS[k].n} {have}/{n}</Chip>; })}{r.ryo ? <Chip col={c.ryo >= benchCost(c, r) ? T.good : T.bad}>{money(benchCost(c, r))}</Chip> : null}</span>;

export function armoryModal(game) {
  const { modal, setModal, c, accent, commit, armTab, setArmTab } = game;
  if (modal !== "armory") return null;
  const bag = c.bag || [], mats = c.mats || {};
  const tabs = [["worn", "Worn"], ["bag", "Bag " + bag.length + "/" + BAG_MAX], ["bench", "Workbench"], ["mats", "Materials"]];
  const seen = Object.values(RECIPES);
  return (
    <Modal wide title="ARMORY" accent={accent} onClose={() => setModal(null)}>
      <div className="ar-tabs" role="tablist">{tabs.map(([k, n]) => <button key={k} role="tab" aria-selected={armTab === k} onClick={() => setArmTab(k)} style={{ color: armTab === k ? T.text : T.soft, background: armTab === k ? accent + "2e" : "transparent", border: "1px solid " + (armTab === k ? accent : T.line) }}>{n}</button>)}</div>
      {armTab === "worn" && <div className="ar-list">{SLOTS.filter(([s]) => c.gear[s]).map(([s, n]) => <div key={s}><div className="bt-lab" style={{ color: T.text }}>{n}</div><Piece it={{ ...c.gear[s], slot: s }}><B on={() => commit((x) => takeOff(x, s))} off={bag.length >= BAG_MAX}>Take off</B></Piece></div>)}
        {SLOTS.some(([s]) => !c.gear[s]) && <div className="ar-none" data-free style={{ color: T.dim, border: "1px dashed " + T.line }}>Nothing yet for: {SLOTS.filter(([s]) => !c.gear[s]).map(([s, n]) => n.toLowerCase() + (bag.some((g) => g.slot === s) ? " (in your bag)" : "")).join(", ")}. The smith on the market may have something, and you can make things at the workbench.</div>}
        <B on={() => setModal("shop")}>Go to the market</B></div>}
      {armTab === "bag" && <div className="ar-list">{!bag.length && <div className="ar-none" style={{ color: T.dim }}>Your bag is empty. Whatever you win, buy or take off is kept here.</div>}
        {bag.map((it, i) => <Piece key={i + it.id} it={it} now={c.gear[it.slot] || null}><B on={() => commit((x) => wear(x, i))} tone={T.good}>Put on</B><B sure="Really sell it?" on={() => commit((x, L) => { x.bag.splice(i, 1); x.ryo += sellPrice(it); P(L, "Sold the " + it.n + " for " + money(sellPrice(it)) + ".", "n"); })}>Sell {money(sellPrice(it))}</B>{!it.legend && <B sure="Really break it?" on={() => commit((x, L) => { breakDown(x, i); P(L, "You took the " + it.n + " apart for what was in it.", "n"); })}>Break down</B>}</Piece>)}</div>}
      {armTab === "bench" && <div className="ar-list">
        <div className="bt-lab" style={{ color: T.text }}>Upgrade Equipment</div>
        {SLOTS.map(([s]) => c.gear[s]).every((x) => !x) && <div className="ar-none" style={{ color: T.dim }}>You are not wearing anything that could be improved.</div>}
        {SLOTS.filter(([s]) => c.gear[s]).map(([s]) => { const it = { ...c.gear[s], slot: s }; const r = temperCost(it); return <Piece key={s} it={it}>{r ? <><Need c={c} r={r} /><B on={() => commit((x, L) => temper(x, L, s))} off={!canPay(c, r)} tone={T.epic}>Improve</B></> : <span style={{ color: T.gold }}>It cannot be made any better.</span>}</Piece>; })}
        <div className="bt-lab" style={{ color: T.text, marginTop: 10 }}>Make</div>
        {seen.map((r) => { const ok = canMake(c, r); const no = r.test && !r.test(c); return <div key={r.id} className="ar-piece" data-recipe={r.id} style={{ background: T.panel, border: "1px solid " + (ok ? T.good + "66" : T.line) }}><div className="ar-top"><b style={{ color: T.text }}>{r.n}</b>{no && <span style={{ color: T.bad }}>{r.tell}</span>}</div><div className="ar-stat" style={{ color: T.soft }}>{r.d}</div><div className="ar-acts"><Need c={c} r={r} /><B on={() => commit((x, L) => make(x, L, r.id))} off={!ok} tone={T.good}>Make</B></div></div>; })}
        <p className="ar-stat" style={{ color: T.dim, fontFamily: SERIF }}>You have not made anything here yet.</p></div>}
      {armTab === "mats" && <div className="ar-list">{Object.entries(MATERIALS).map(([k, m]) => <div key={k} className="ar-piece" style={{ background: T.panel, border: "1px solid " + T.line, opacity: mats[k] ? 1 : 0.72 }}><div className="ar-top"><b style={{ color: T.text }}>{m.n}</b><span style={{ color: mats[k] ? T.gold : T.dim }}>{mats[k] || 0}</span></div><div className="ar-stat" style={{ color: T.soft, fontFamily: SERIF }}>{m.d}</div><div className="ar-stat" style={{ color: T.dim }}>{m.from}.</div></div>)}</div>}
    </Modal>
  );
}
