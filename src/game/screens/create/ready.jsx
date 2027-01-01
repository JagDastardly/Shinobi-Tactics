/* The last step: everything that is chosen and everything left to chance, how good you are to begin with, and how this life is played */
import { tailed } from "../../data/villages.js";
import React, { useEffect } from "react";
import { SERIF, T } from "../../core/theme.js";
import { STAT_KEYS, cl, fullName } from "../../core/helpers.js";
import { describe, isWoman, personLook } from "../../data/looks.js";
import { TRAITS } from "../../data/gifts.js";
import { potential } from "../../core/growth.js";
import { basic, chosen } from "../../core/affinity.js";
import { boneless, clanOfDraft, isOpen, openTo } from "../../systems/openings.js";
import { FATES } from "../../systems/destiny.js";
import { joinList } from "../../war/greatwars.js";
import { COMBAT, CombatMark } from "../../modals/loadout.jsx";
import { Figure } from "../../ui/look.jsx";
import { StatWeb } from "../../ui/web.jsx";
import { Box, DARK, Head, eraOfDraft, startOf, villageOfDraft } from "./parts.jsx";

const Choice = ({ k, on, accent, n, d, art, attr, go }) => <button role="radio" aria-checked={on} {...{ [attr]: k }} onClick={go} className="cr-choice in-card" style={{ background: on ? "linear-gradient(160deg," + accent + "26, var(--pr-card, rgba(6,8,14,.78)))" : "var(--pr-card, rgba(10,12,19,.55))", borderColor: on ? accent : "var(--pr-line, rgba(255,255,255,.1))", color: DARK.on }}>{art}<span><b>{n}</b><i>{d}</i></span></button>;
export function Ready({ draft, set, accent, goTo, game, okay }) {
  const cs = startOf(draft), canon = !!cs.era, E = eraOfDraft(draft), V = villageOfDraft(draft), g = draft.gifts || {}, p = game.preview, name = canon ? cs.n : fullName(draft.name, draft.clan, draft.single);
  /* what you see here is what you get: the skills are rolled for these choices, and kept when you begin */
  useEffect(() => { if (!canon && !p) game.rollPreview(); }, [p]); // eslint-disable-line react-hooks/exhaustive-deps
  const tr = (g.traits || []).map((id) => TRAITS[id]).filter(Boolean), ap = Object.entries(g.apt || {}).filter(([, n]) => n).map(([k, n]) => (STAT_KEYS.find((x) => x[0] === k) || [])[1] + (n > 0 ? " +" + n : " −" + -n)), has = (k) => tr.some((t) => t.kind === k), miss = [!has("gift") && "gift", !has("flaw") && "flaw"].filter(Boolean), born = (clanOfDraft(draft) || {}).made || null, rel = basic((g.rel || {}).picks).length ? chosen(g.rel, clanOfDraft(draft)) : born ? [...new Set((born.rel ? [born.rel] : []).concat(born.nats || []))] : [], op = !canon && isOpen(draft) ? openTo(draft) : null;
  const rows = canon ? [[0, "Start as", cs.n], [0, "Gender", isWoman(cs.n) ? "Female" : "Male"], cs.role === "born" && cs.born && [0, "Born in", String(cs.born)], [0, "Clan", cs.clan === "Civilian-born" ? "None" : cs.clan]].filter(Boolean) : [[0, "Start as", "Somebody new"], [1, "Era", E.n], [2, "Name", name || (p && p.name ? p.name + ", by chance" : null)], [2, "Gender", draft.gender === "f" ? "Female" : "Male"], [2, E.hideVillages ? "Land" : "Village", E.hideVillages ? V.land : V.name], [3, "Clan", draft.clan === "__random" ? (p && p.clan ? (p.clan === "Civilian-born" ? "None" : p.clan) + ", by chance" : null) : draft.clan === "Civilian-born" ? "None" : draft.clan + (draft.clan === "Hyuga" && draft.house ? ", " + draft.house + " house" : boneless(draft) ? ", without the bone release" : "") + (op ? ". " + op.n : "")],
    [4, "Talents", tr.length ? joinList(tr.map((t) => t.n)) + (miss.length ? ". A " + miss.join(" and a ") + " will be left to chance" : "") : null], ap.length > 0 && [4, "Aptitude", ap.join(", ")], [4, "Releases", rel.length ? joinList(rel) : null], [5, "Appearance", draft.look ? describe(draft.look) : null]].filter(Boolean);
  const shown = p && { ...p, traits: (g.traits || []).map((id) => ({ id, lv: 1 })), apt: g.apt || {}, stats: Object.fromEntries(STAT_KEYS.map(([k]) => [k, Math.min(44, cl(p.stats[k] + ((g.apt || {})[k] || 0) * 3, 3))])) };
  return <div className="in-rise">
    <Box accent={accent} className="in-sum" data-summary>
      {(draft.look || canon) && <span className="in-sum-f"><Figure look={canon ? personLook(cs.n, { clan: cs.clan, gender: isWoman(cs.n) ? "f" : "m" }) : draft.look} w={150} h={226} scene="dusk" /></span>}
      <div><h2 style={{ fontFamily: SERIF }}>{name || (p && p.name) || "Somebody new"}</h2>{canon && <p className="cr-say" style={{ color: T.soft }}>{cs.d}</p>}
        {rows.map(([st, k, v]) => <div key={k} className="in-sum-r" style={{ borderTop: "1px solid " + T.line }}><span style={{ color: T.soft }}>{k}</span><b style={{ color: v ? T.text : T.gold }}>{v || "Random"}</b><button onClick={() => goTo(st)} aria-label={"Change " + k.toLowerCase()} style={{ color: T.soft, border: "1px solid " + T.line }}>Change</button></div>)}
        {!okay && <p role="alert" style={{ color: T.bad }}>Your talents cost more points than you have. Change them first.</p>}</div></Box>
    {!canon && shown && <><Head s="The filled area is where you begin, and the dotted line is how far each skill comes easily">Starting skills</Head><Box accent={accent} className="cr-web"><StatWeb stats={shown.stats} could={Object.fromEntries(STAT_KEYS.map(([k]) => [k, potential(shown, k)]))} col={accent} size={270} /><div>{draft.clan === "__random" && <p className="cr-say" style={{ color: T.soft }}>Chance has given you {p.clan === "Civilian-born" ? "no clan" : "the " + p.clan + " clan" + (p.kg ? ", with " + p.kg : "")}. “Roll again” gives you something else.</p>}{p.beast && <p className="cr-say" style={{ color: T.epic }}>The {tailed(p.beast.tails)} is sealed inside you.</p>}<p className="cr-say" style={{ color: T.soft }}>Most people start between F and D. What counts is how you train.</p><button data-do="roll" onClick={game.rollPreview} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.text }}>Roll again</button></div></Box></>}
    <Head s="You can change this later under Battle Techniques">How you fight</Head>
    <div className="cr-two" role="radiogroup" aria-label="How you fight">{Object.entries(COMBAT).map(([k, m]) => { const on = (draft.combat || "grid") === k; return <Choice key={k} k={k} attr="data-combat" on={on} accent={accent} n={m.n} d={m.d} art={<CombatMark k={k} col={on ? accent : DARK.dim} />} go={() => set({ combat: k }, true)} />; })}</div>
    {!canon && <><Head>Where the life begins</Head><div className="cr-two" role="radiogroup" aria-label="Start at">{[["0", "At birth", "You decide a few things in the first four years as well."], ["4", "At four", "Those years are decided for you, and you begin by choosing a temperament."]].map(([k, n, d]) => <Choice key={k} k={k} attr="data-start" on={game.startAge === k} accent={accent} n={n} d={d} go={() => game.setStartAge(k)} />)}</div>
      <Head s="Everybody has a Destiny. It is your luck, and it decides whether the rarest powers can open for you. You see it once, when your life ends.">Destiny</Head><div className="cr-two" role="radiogroup" aria-label="Destiny">{Object.entries(FATES).map(([k, [n, d]]) => <Choice key={k} k={k} attr="data-fate" on={(draft.fateMode || "neji") === k} accent={accent} n={n} d={d} go={() => set({ fateMode: k }, true)} />)}</div></>}
  </div>;
}
