/* The creation screen's step for what you are born with: points in a normal life, anything at all in an unleashed one */
import React from "react";
import { SERIF, T } from "../core/theme.js";
import { STAT_KEYS } from "../core/helpers.js";
import { APT, BOONS, BUDGET, GREAT, MAX_BACK, MAX_TRAITS, TRAITS, boonNext, boonsCost, clanCost, greatOf } from "../data/gifts.js";
import { countGifts, giftBlock, giftCost, giftLeft, ledger, rollGifts, setHolds } from "../systems/nature.js";
import { CLANS } from "../data/villages.js";
import { glass } from "../ui/art.jsx";
import { TraitCard } from "../modals/self.jsx";
import { FATES } from "../systems/destiny.js";

export const EMPTY = { traits: [], apt: {} };
export const draftLeft = (d) => giftLeft(d.gifts || EMPTY, CLANS.find((x) => x.n === d.clan), ((d.boons || {}).gift) || 0);
/* a set of points that was fine with one clan may not be with another */
export const giftsOk = (d) => !d.gifts || d.mode === "unleashed" || (draftLeft(d) >= 0 && setHolds(d.gifts.traits));

export function Gifts({ draft, setDraft, accent, canon }) {
  const free = draft.mode === "unleashed", g = draft.gifts || EMPTY, clan = CLANS.find((x) => x.n === draft.clan), left = draftLeft(draft), cost = giftCost(g, clan), B = draft.boons || {}, lp = ledger(), used = boonsCost(B);
  if (canon) return <div style={{ color: T.text, ...glass(accent) }} className="p-4"><p style={{ fontFamily: SERIF, color: T.soft }}>You are starting as somebody the histories already know. What they were born with comes with the name.</p></div>;
  const [own, setOwn] = React.useState(false); const set = (p) => setDraft({ ...draft, gifts: { ...g, ...p } });
  const flip = (id) => { if ((g.traits || []).includes(id)) { const rest = g.traits.filter((x) => x !== id); return set({ traits: free || setHolds(rest) ? rest : rest.filter((x) => !GREAT[x]) }); } if (!giftBlock(g, id, left, free, clan)) set({ traits: g.traits.concat([id]) }); };
  const step = (k, d) => { const n = (g.apt[k] || 0) + d; if (n < -1 || n > (free ? 3 : 2)) return; const apt = { ...g.apt, [k]: n }; if (!n) delete apt[k]; if (free || d < 0 || giftLeft({ ...g, apt }, clan, B.gift || 0) >= 0) set({ apt }); };
  const boon = (id, d) => { const n = (B[id] || 0) + d; if (n < 0 || n > BOONS[id].max || (d > 0 && used + boonNext(id, B[id] || 0) > lp.n)) return; setDraft({ ...draft, boons: { ...B, [id]: n } }); };
  const chance = () => { for (let i = 0; i < 60; i++) { const r = rollGifts(50); if (free || giftLeft(r, clan, B.gift || 0) >= 0) { setDraft({ ...draft, gifts: r }); return; } } };
  const btn = (on) => ({ background: on ? accent : T.panel, color: on ? "#06070c" : T.text, border: "1px solid " + (on ? accent : T.line) });
  const lab = (t, s) => <div className="gf-lab"><b style={{ color: T.text }}>{t}</b><span style={{ color: T.dim }}>{s}</span></div>;
  const list = (kind) => Object.keys(TRAITS).filter((id) => TRAITS[id].born && (kind === "great" ? GREAT[id] : TRAITS[id].kind === kind && !GREAT[id])).map((id) => { const on = (g.traits || []).includes(id), no = !on && giftBlock(g, id, left, free, clan), great = greatOf(g.traits), pts = great && TRAITS[id].kind === "flaw" ? 0 : GREAT[id] || TRAITS[id].cost; return <TraitCard key={id} id={id} on={on} off={no} onClick={() => flip(id)} note={no || null} right={free ? "" : pts > 0 ? pts + " pt" : pts < 0 ? "+" + -pts + " pt" : great && TRAITS[id].kind === "flaw" ? "pays for " + TRAITS[great].n : "0 pt"} />; });
  return (
    <div className="gf" style={{ color: T.text, ...glass(accent), padding: 16 }}>
      <div className="gf-modes" role="radiogroup" aria-label="Rules for this life">{[["normal", "Normal", "A set number of points. Flaws give points back."], ["unleashed", "Unleashed", "Take whatever you like, Generational Prodigy included. Leaves half the legacy points."]].map(([id, n, d]) => <button key={id} role="radio" aria-checked={(draft.mode || "normal") === id} data-mode={id} onClick={() => setDraft({ ...draft, mode: id, gifts: id === "normal" ? { traits: (g.traits || []).filter((q) => !TRAITS[q].rare && !GREAT[q]).slice(0, 8), apt: Object.fromEntries(Object.entries(g.apt || {}).map(([k, v]) => [k, Math.min(2, v)])) } : g })} style={{ border: "1px solid " + ((draft.mode || "normal") === id ? accent : T.line), background: (draft.mode || "normal") === id ? accent + "22" : "transparent", color: T.text }}><b>{n}</b><span style={{ color: T.soft }}>{d}</span></button>)}</div>
      <div className="gf-bar" style={{ background: T.panel2, border: "1px solid " + (left < 0 && !free ? T.bad : T.line) }}>
        {free ? <b style={{ color: accent, fontFamily: SERIF, fontSize: 18 }}>No limit</b> : <><b data-left={left} style={{ color: left < 0 ? T.bad : accent, fontFamily: SERIF, fontSize: 26 }}>{left}</b><span style={{ color: T.soft }}>{left < 0 ? "over. Take something off, or take on a flaw." : (left === 1 ? "point" : "points") + " left of " + (BUDGET + (B.gift || 0) + cost.back - Math.min(0, clanCost(clan))) + (cost.back ? ", " + cost.back + " of them from flaws" : "") + "."}{clanCost(clan) ? (clanCost(clan) > 0 ? " The " + clan.n + " blood costs " + clanCost(clan) + "." : " Three of them are for being born to nobody, which is harder than it sounds.") : ""}{cost.over ? " Flaws give back " + MAX_BACK + " at most." : ""}</span></>}
        <span className="gf-acts"><button onClick={chance} style={btn(false)}>Random</button><button onClick={() => setDraft({ ...draft, gifts: EMPTY })} style={btn(false)}>Clear</button></span>
      </div>
      {!free && <p className="gf-miss" data-count={countGifts(g.traits)} style={{ color: T.text, border: "1px solid " + T.line, borderLeft: "3px solid " + T.gold }}><b>{countGifts(g.traits)} of {MAX_TRAITS} gifts chosen.</b> Flaws are not counted, and give points back. {left > 0 && (g.traits || []).length > 0 ? "Points you do not spend become a small head start in your best skill. " : ""}If you leave out gifts or flaws altogether, one is left to chance.</p>}
      {!free && <div className="gf-ready" role="group" aria-label="Ready-made starts">{lab("Ready-made starts", "Press one to take it, then change anything you like.")}<div className="gf-starts">{STARTS.filter(([, , t, apt]) => giftLeft({ traits: t, apt }, clan, B.gift || 0) >= 0).map(([n, d, t, apt]) => { const on = JSON.stringify([...t].sort()) === JSON.stringify([...(g.traits || [])].sort()); return <button key={n} data-start={n} aria-pressed={on} onClick={() => setDraft({ ...draft, gifts: { traits: t, apt } })} style={btn(on)}><b>{n}</b><span>{d}</span><i>{t.map((id) => TRAITS[id].n).concat(Object.entries(apt).map(([k, v]) => "+" + v + " " + STAT_KEYS.find((x) => x[0] === k)[1])).join(", ")}. {giftLeft({ traits: t, apt }, clan, B.gift || 0)} points left to spend.</i></button>; })}</div></div>}
      <details className="gf-own" open={free || !!own}><summary onClick={(e) => { e.preventDefault(); setOwn(!own); }} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.text }}>Choose every trait yourself<span style={{ color: accent }}>{own ? "Close" : "Open"}</span></summary>
      {lab("Aptitude", "How far each skill comes naturally. Past that it is slow, and breakthroughs cost more.")}
      <div className="gf-apt">{STAT_KEYS.map(([k, l]) => { const n = g.apt[k] || 0; return <div key={k} style={{ border: "1px solid " + T.line }}><span data-stat={k}>{l}</span><span className="gf-step"><button aria-label={"Less " + l} onClick={() => step(k, -1)} disabled={n <= -1} style={btn(false)}>−</button><b style={{ color: n > 0 ? T.good : n < 0 ? T.bad : T.soft }}>{APT[n][0]}</b><button aria-label={"More " + l} data-apt={k} onClick={() => step(k, 1)} disabled={n >= (free ? 3 : 2)} style={btn(false)}>+</button></span></div>; })}</div>
      {lab("Great Gifts", "One to a person. Each needs " + 3 + " flaws, one of them serious, and those flaws pay for it.")}<div className="self-traits">{list("great")}</div>
      {lab("Gifts", "They grow if you live by them, and rust if you do not.")}<div className="self-traits">{list("gift")}</div>
      {lab("Both at once", "")}<div className="self-traits">{list("mixed")}</div>
      {lab("Flaws", "They can be overcome, and usually leave something good behind. They can also get worse.")}<div className="self-traits">{list("flaw")}</div>
      </details>
      {lp.n > 0 && <>{lab("Legacy", (lp.n - used) + " legacy points left from the lives before this one")}<div className="self-traits">{Object.entries(BOONS).filter(([, q]) => q.for !== "heir").map(([id, q]) => <BoonRow key={id} id={id} q={q} n={B[id] || 0} can={used + boonNext(id, B[id] || 0) <= lp.n} go={(d) => boon(id, d)} />)}</div></>}
      <p style={{ color: T.dim, fontSize: 12.5, marginTop: 14 }}>One more thing is decided at birth, and nobody is told what it is: Destiny. It is luck, and it decides whether the very rarest powers can open for you. You will see it once, at the very end.</p>
      <div className="gf-modes" role="radiogroup" aria-label="Destiny">{Object.entries(FATES).map(([k, [n, d]]) => <button key={k} role="radio" aria-checked={(draft.fateMode || "neji") === k} data-fate={k} onClick={() => setDraft({ ...draft, fateMode: k })} style={btn((draft.fateMode || "neji") === k)}><b>{n}</b><span>{d}</span></button>)}</div>
    </div>
  );
}
/* whole people, for anybody who would sooner start playing: name, what it is like, traits, aptitudes. Each fits in ten points */
export const STARTS = [
  ["Quick learner", "Picks up techniques fast. Easily tricked by illusions.", ["quick", "mind", "literal"], { nin: 1 }],
  ["Close-range fighter", "Strong, fast and hard to knock down. Loses their temper, and is easily tricked by illusions.", ["body", "feet", "iron", "literal", "temper"], { tai: 1 }],
  ["Deep chakra", "Can keep going long after everybody else has stopped. Wastes some of it.", ["reserves", "spark", "leaky"], { cha: 1 }],
  ["Healer", "Careful hands and a calm head. Faints at blood, for now.", ["control", "healer", "mind", "blood"], { con: 1 }],
  ["Illusionist", "Gets into other people's heads. Not strong.", ["dream", "control", "senses", "clumsy"], { gen: 1 }],
  ["Late starter", "Slow until twenty, and then very hard to stop.", ["late", "iron", "ox", "timid"], { str: 1 }],
];
export const BoonRow = ({ id, q, n, can, go }) => <div className="tr-card" data-boon={id} style={{ border: "1px solid " + (n ? T.gold : T.line), borderLeft: "3px solid " + T.gold, background: n ? T.gold + "1c" : T.panel, color: T.text }}><span className="tr-h"><b style={{ fontFamily: SERIF }}>{q.n}</b><span style={{ color: T.gold }}>{n >= q.max ? "Bought" : boonNext(id, n) + " LP"}</span></span><span style={{ color: T.soft }}>{q.d}</span><span className="gf-step"><button aria-label={"Less: " + q.n} disabled={!n} onClick={() => go(-1)} style={{ border: "1px solid " + T.line, color: T.text }}>−</button><b>{n} of {q.max}</b><button aria-label={"More: " + q.n} disabled={!can || n >= q.max} onClick={() => go(1)} style={{ border: "1px solid " + T.line, color: T.text }}>+</button></span></div>;
