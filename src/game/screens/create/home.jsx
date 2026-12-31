/* Step 3: name, gender and home */
import React, { useMemo } from "react";
import { T } from "../../core/theme.js";
import { CLANS, VILLAGES, clansIn } from "../../data/villages.js";
import { elsewhere, worldFor } from "../../core/made.js";
import { VILLAGE_FELL, VILLAGE_FOUNDED } from "../../data/founded.js";
import { buildLine, villageExists } from "../../world/kagelines.js";
import { joinList } from "../../war/greatwars.js";
import { Culture, hasCulture } from "../../ui/culture.jsx";
import { Crest } from "../../ui/art.jsx";
import { Figure } from "../../ui/look.jsx";
import { freshLook } from "../../core/home.js";
import { Box, DARK, Facts, Head, Pick, Spread, Title, bornIn, eraOfDraft, villageOfDraft } from "./parts.jsx";
import { NO_GEAR } from "../../data/accessories.js";

const GENDERS = [["m", "Male", "Clothes, hair and face as men in your village have them.", "M10 20a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM14.500 9.500 20 4M15 4h5v5"], ["f", "Female", "Clothes, hair and face as women in your village have them.", "M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM12 15v7M8.500 18.500h7"]];
/* the Kage when you are born: a name only where it is certain, which means somebody from the story */
const leader = (d, mode) => { const y = bornIn(d), c = { year: y, birthYear: y, era: d.era, village: d.village, line: {}, kages: {}, chron: [], noStory: mode }; if (!villageExists(c, d.village)) return null; try { const l = buildLine(c, d.village).current; return !l ? null : l.id ? l.name + ", when you are born" : "Decided when you are born"; } catch (e) { return null; } };
const note = (d, id) => { const y = bornIn(d); return VILLAGE_FELL[id] && y >= VILLAGE_FELL[id] ? "Destroyed in " + VILLAGE_FELL[id] : VILLAGE_FOUNDED[id] > y ? "Founded in " + VILLAGE_FOUNDED[id] : null; };
export function Home({ draft, set, accent }) {
  const E = eraOfDraft(draft), V = villageOfDraft(draft), wild = !!E.hideVillages, clans = clansIn(V.id), W = worldFor(draft.world), mode = W && W.people !== true ? (W.people === "kage" ? 2 : 1) : draft.noStory || 0, who = wild ? null : leader(draft, mode), n = note(draft, V.id), fell = VILLAGE_FELL[V.id] && bornIn(draft) >= VILLAGE_FELL[V.id];
  /* a clan stays chosen when you look at another village: every family can have moved there */
  const stays = (vid) => ["__random", "Civilian-born"].includes(draft.clan) || CLANS.some((k) => k.n === draft.clan && k.made) || clansIn(vid).some((k) => k.n === draft.clan) || elsewhere(vid, W, !(draft.noStory === 1 || (W && W.people === false)), bornIn(draft)).some((k) => k.n === draft.clan);
  const faces = useMemo(() => Object.fromEntries(["m", "f"].map((g) => [g, { ...freshLook((draft.name.trim() || "somebody new") + (g === "m" ? "" : " "), { vid: draft.village, clan: "__random", gender: g }), ...NO_GEAR }])), [draft.village, draft.name.trim()]);
  return <div className="in-rise">
    <Box accent={accent} className="cr-name"><input value={draft.name} onChange={(e) => set({ name: e.target.value }, true)} aria-label="Name" placeholder="Name (blank for random)" style={{ color: T.text }} />
    </Box>
    <div className="cr-gender" role="radiogroup" aria-label="Gender">{GENDERS.map(([g, l, d, sign]) => { const on = draft.gender === g; return <button key={g} type="button" role="radio" aria-checked={on} aria-label={l} data-gender={g} onClick={() => set({ gender: g })} className="in-card" style={{ background: on ? "linear-gradient(160deg," + accent + "2e, var(--pr-card, rgba(6,8,14,.8)))" : "var(--pr-card, rgba(10,12,19,.55))", borderColor: on ? accent : "var(--pr-line, rgba(255,255,255,.12))", color: DARK.on }}><Figure look={faces[g]} w={96} h={148} /><span><b>{l}<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden fill="none" stroke={on ? accent : DARK.dim} strokeWidth="2.4" strokeLinecap="round"><path d={sign} /></svg></b><i style={{ color: DARK.dim }}>{d}</i></span></button>; })}</div>
    <Head s={wild ? "There are no hidden villages yet. You live where one will be founded." : null}>{wild ? "Homeland" : "Home village"}</Head>
    <Spread className="cr-homes" items={VILLAGES.map((v) => { const on = draft.village === v.id, q = !wild && note(draft, v.id); return { k: v.id, on, el: <Pick on={on} accent={v.accent} data-village={v.id} onClick={() => set({ village: v.id, clan: stays(v.id) ? draft.clan : "__random" })}><span className="cr-mark" style={{ color: on ? v.accent : DARK.dim }}><Crest vid={v.id} size={24} color="currentColor" /></span><span><b>{wild ? v.land : v.name}</b><i>{q || (wild ? clansIn(v.id).length + " clans" : v.land)}</i></span></Pick> }; })} box={<Box accent={V.accent} data-about="village"><Title>{wild ? V.land : V.name}</Title>{!wild && <p className="cr-say" style={{ color: T.soft }}>{V.d}{fell ? " You grow up among the people who came back after " + VILLAGE_FELL[V.id] + "." : ""}</p>}
      <Facts rows={[!wild && ["Country", V.land], !wild && [V.kage, who ? who : n ? "Nobody yet. The village is founded later" : null], ["Clans", clans.length ? joinList(clans.map((x) => x.n)) : "None that people have heard of"], ["Chakra", V.bias + " Release is a little more common here than elsewhere"]]} /></Box>} />
    {!wild && !n && hasCulture(V.id) && <Box accent={V.accent} data-about="culture"><Title>Life in {V.name}</Title><Culture vid={V.id} name={V.name} accent={V.accent} short /></Box>}
  </div>;
}
