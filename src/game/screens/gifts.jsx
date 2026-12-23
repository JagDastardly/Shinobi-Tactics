/* The creation screen's step for what you are born with: points in a normal life, anything at all in an unleashed one */
import React from "react";
import { SERIF, T } from "../core/theme.js";
import { STAT_KEYS } from "../core/helpers.js";
import { APT, BOONS, BUDGET, MAX_BACK, TRAITS, clanCost } from "../data/gifts.js";
import { giftBlock, giftCost, giftLeft, ledger, rollGifts } from "../systems/nature.js";
import { CLANS } from "../data/villages.js";
import { glass } from "../ui/art.jsx";
import { TraitCard } from "../modals/self.jsx";

export const EMPTY = { traits: [], apt: {} };
export const draftLeft = (d) => giftLeft(d.gifts || EMPTY, CLANS.find((x) => x.n === d.clan), ((d.boons || {}).gift) || 0);
/* a set of points that was fine with one clan may not be with another */
export const giftsOk = (d) => !d.gifts || d.mode === "unleashed" || draftLeft(d) >= 0;

export function Gifts({ draft, setDraft, accent, canon }) {
  const free = draft.mode === "unleashed", g = draft.gifts || EMPTY, clan = CLANS.find((x) => x.n === draft.clan), left = draftLeft(draft), cost = giftCost(g, clan), B = draft.boons || {}, lp = ledger(), used = Object.entries(B).reduce((a, [id, n]) => a + BOONS[id].cost * n, 0);
  if (canon) return <div style={{ color: T.text, ...glass(accent) }} className="p-4"><p style={{ fontFamily: SERIF, color: T.soft }}>You are starting as somebody the histories already know. What they were born with comes with the name.</p></div>;
  const set = (p) => setDraft({ ...draft, gifts: { ...g, ...p } });
  const flip = (id) => { if ((g.traits || []).includes(id)) return set({ traits: g.traits.filter((x) => x !== id) }); if (!giftBlock(g, id, left, free)) set({ traits: g.traits.concat([id]) }); };
  const step = (k, d) => { const n = (g.apt[k] || 0) + d; if (n < -1 || n > (free ? 3 : 2)) return; const apt = { ...g.apt, [k]: n }; if (!n) delete apt[k]; if (free || d < 0 || giftLeft({ ...g, apt }, clan, B.gift || 0) >= 0) set({ apt }); };
  const boon = (id, d) => { const n = (B[id] || 0) + d; if (n < 0 || n > BOONS[id].max || (d > 0 && used + BOONS[id].cost > lp.n)) return; setDraft({ ...draft, boons: { ...B, [id]: n } }); };
  const chance = () => { for (let i = 0; i < 60; i++) { const r = rollGifts(50); if (free || giftLeft(r, clan, B.gift || 0) >= 0) { setDraft({ ...draft, gifts: r }); return; } } };
  const btn = (on) => ({ background: on ? accent : T.panel, color: on ? "#06070c" : T.text, border: "1px solid " + (on ? accent : T.line) });
  const lab = (t, s) => <div className="gf-lab"><b style={{ color: T.text }}>{t}</b><span style={{ color: T.dim }}>{s}</span></div>;
  const list = (kind) => Object.keys(TRAITS).filter((id) => TRAITS[id].born && TRAITS[id].kind === kind).map((id) => { const on = (g.traits || []).includes(id), no = !on && giftBlock(g, id, left, free); return <TraitCard key={id} id={id} on={on} off={no} onClick={() => flip(id)} note={no || null} right={free ? "" : TRAITS[id].cost > 0 ? TRAITS[id].cost + " pt" : "+" + -TRAITS[id].cost + " pt"} />; });
  return (
    <div className="gf" style={{ color: T.text, ...glass(accent), padding: 16 }}>
      <div className="gf-modes" role="radiogroup" aria-label="Rules for this life">{[["normal", "Normal", "Ten points. Flaws give points back."], ["unleashed", "Unleashed", "Take whatever you like, Generational Prodigy included. Leaves half the legacy points."]].map(([id, n, d]) => <button key={id} role="radio" aria-checked={(draft.mode || "normal") === id} data-mode={id} onClick={() => setDraft({ ...draft, mode: id, gifts: id === "normal" ? { traits: (g.traits || []).filter((q) => !TRAITS[q].rare).slice(0, 4), apt: Object.fromEntries(Object.entries(g.apt || {}).map(([k, v]) => [k, Math.min(2, v)])) } : g })} style={{ border: "1px solid " + ((draft.mode || "normal") === id ? accent : T.line), background: (draft.mode || "normal") === id ? accent + "22" : "transparent", color: T.text }}><b>{n}</b><span style={{ color: T.soft }}>{d}</span></button>)}</div>
      <div className="gf-bar" style={{ background: T.panel2, border: "1px solid " + (left < 0 && !free ? T.bad : T.line) }}>
        {free ? <b style={{ color: accent, fontFamily: SERIF, fontSize: 18 }}>No limit</b> : <><b data-left={left} style={{ color: left < 0 ? T.bad : accent, fontFamily: SERIF, fontSize: 26 }}>{left}</b><span style={{ color: T.soft }}>{left < 0 ? "over. Take something off, or take on a flaw." : (left === 1 ? "point" : "points") + " left of " + (BUDGET + (B.gift || 0) + cost.back - Math.min(0, clanCost(clan))) + (cost.back ? ", " + cost.back + " of them from flaws" : "") + "."}{clanCost(clan) ? (clanCost(clan) > 0 ? " The " + clan.n + " blood costs " + clanCost(clan) + "." : " Three of them are for being born to nobody, which is harder than it sounds.") : ""}{cost.over ? " Flaws give back " + MAX_BACK + " at most." : ""}</span></>}
        <span className="gf-acts"><button onClick={chance} style={btn(false)}>Leave it to chance</button><button onClick={() => setDraft({ ...draft, gifts: EMPTY })} style={btn(false)}>Clear</button></span>
      </div>
      {(() => { const has = (k) => (g.traits || []).some((id) => TRAITS[id] && TRAITS[id].kind === k), miss = [!has("gift") && "gift", !free && !has("flaw") && "flaw"].filter(Boolean); return miss.length ? <p className="gf-miss" data-miss={miss.join("-")} style={{ color: T.text, border: "1px solid " + T.line, borderLeft: "3px solid " + T.gold }}>Everybody is born with a gift and a flaw. You have not chosen a {miss.join(" or a ")}, so {miss.length > 1 ? "they" : "it"} will be left to chance.</p> : null; })()}
      {lab("Aptitude", "How far each skill comes naturally. Past that it is slow, and breakthroughs cost more.")}
      <div className="gf-apt">{STAT_KEYS.map(([k, l]) => { const n = g.apt[k] || 0; return <div key={k} style={{ border: "1px solid " + T.line }}><span data-stat={k}>{l}</span><span className="gf-step"><button aria-label={"Less " + l} onClick={() => step(k, -1)} disabled={n <= -1} style={btn(false)}>−</button><b style={{ color: n > 0 ? T.good : n < 0 ? T.bad : T.soft }}>{APT[n][0]}</b><button aria-label={"More " + l} data-apt={k} onClick={() => step(k, 1)} disabled={n >= (free ? 3 : 2)} style={btn(false)}>+</button></span></div>; })}</div>
      {lab("Gifts", "They grow if you live by them, and rust if you do not.")}<div className="self-traits">{list("gift")}</div>
      {lab("Both at once", "")}<div className="self-traits">{list("mixed")}</div>
      {lab("Flaws", "They can be overcome, and usually leave something good behind. They can also get worse.")}<div className="self-traits">{list("flaw")}</div>
      {lp.n > 0 && <>{lab("Legacy", (lp.n - used) + " points left from the lives before this one")}<div className="self-traits">{Object.entries(BOONS).filter(([, q]) => q.for !== "heir").map(([id, q]) => <BoonRow key={id} id={id} q={q} n={B[id] || 0} can={used + q.cost <= lp.n} go={(d) => boon(id, d)} />)}</div></>}
      <p style={{ color: T.dim, fontSize: 12.5, marginTop: 14 }}>One more thing is decided at birth, and nobody is told what it is: Destiny. You will see it once, at the very end.</p>
    </div>
  );
}
export const BoonRow = ({ id, q, n, can, go }) => <div className="tr-card" data-boon={id} style={{ border: "1px solid " + (n ? T.gold : T.line), borderLeft: "3px solid " + T.gold, background: n ? T.gold + "1c" : T.panel, color: T.text }}><span className="tr-h"><b style={{ fontFamily: SERIF }}>{q.n}</b><span style={{ color: T.gold }}>{q.cost} LP</span></span><span style={{ color: T.soft }}>{q.d}</span><span className="gf-step"><button aria-label={"Less: " + q.n} disabled={!n} onClick={() => go(-1)} style={{ border: "1px solid " + T.line, color: T.text }}>−</button><b>{n} of {q.max}</b><button aria-label={"More: " + q.n} disabled={!can || n >= q.max} onClick={() => go(1)} style={{ border: "1px solid " + T.line, color: T.text }}>+</button></span></div>;
