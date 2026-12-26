/* Step 3: name, gender and home */
import React from "react";
import { T } from "../../core/theme.js";
import { VILLAGES, clansIn } from "../../data/villages.js";
import { VILLAGE_FELL, VILLAGE_FOUNDED } from "../../data/founded.js";
import { buildLine, villageExists } from "../../world/kagelines.js";
import { joinList } from "../../war/greatwars.js";
import { Culture, hasCulture } from "../../ui/culture.jsx";
import { Crest } from "../../ui/art.jsx";
import { Box, DARK, Facts, Head, Pick, Spread, Title, bornIn, eraOfDraft, villageOfDraft } from "./parts.jsx";

const leader = (d) => { const y = bornIn(d), c = { year: y, birthYear: y, era: d.era, village: d.village, line: {}, kages: {}, chron: [] }; if (!villageExists(c, d.village)) return null; try { const l = buildLine(c, d.village); return l.current ? l.current.name : null; } catch (e) { return null; } };
const note = (d, id) => { const y = bornIn(d); return VILLAGE_FELL[id] && y >= VILLAGE_FELL[id] ? "Destroyed in " + VILLAGE_FELL[id] : VILLAGE_FOUNDED[id] > y ? "Founded in " + VILLAGE_FOUNDED[id] : null; };
export function Home({ draft, set, accent }) {
  const E = eraOfDraft(draft), V = villageOfDraft(draft), wild = !!E.hideVillages, clans = clansIn(V.id), who = wild ? null : leader(draft), n = note(draft, V.id), fell = VILLAGE_FELL[V.id] && bornIn(draft) >= VILLAGE_FELL[V.id];
  return <div className="in-rise">
    <Box accent={accent} className="cr-name"><input value={draft.name} onChange={(e) => set({ name: e.target.value }, true)} aria-label="Name" placeholder="Name (blank for random)" style={{ color: T.text }} />
      <div role="radiogroup" aria-label="Gender">{[["m", "Male"], ["f", "Female"]].map(([g, l]) => { const on = draft.gender === g; return <button key={g} role="radio" aria-checked={on} onClick={() => set({ gender: g })} style={{ background: on ? accent : "rgba(255,255,255,.05)", color: on ? "#06070c" : T.soft, borderColor: on ? accent : "rgba(255,255,255,.14)" }}>{l}</button>; })}</div></Box>
    <Head s={wild ? "There are no hidden villages yet. You live where one will be founded." : null}>{wild ? "Homeland" : "Home village"}</Head>
    <Spread className="cr-homes" items={VILLAGES.map((v) => { const on = draft.village === v.id, q = !wild && note(draft, v.id); return { k: v.id, on, el: <Pick on={on} accent={v.accent} data-village={v.id} onClick={() => set({ village: v.id, clan: "__random" })}><span className="cr-mark" style={{ color: on ? v.accent : DARK.dim }}><Crest vid={v.id} size={24} color="currentColor" /></span><span><b>{wild ? v.land : v.name}</b><i>{q || (wild ? clansIn(v.id).length + " clans" : v.land)}</i></span></Pick> }; })} box={<Box accent={V.accent} data-about="village"><Title>{wild ? V.land : V.name}</Title>{!wild && <p className="cr-say" style={{ color: T.soft }}>{V.d}{fell ? " You grow up among the people who came back after " + VILLAGE_FELL[V.id] + "." : ""}</p>}
      <Facts rows={[!wild && ["Country", V.land], !wild && [V.kage, who ? who + ", when you are born" : n ? "Nobody yet. The village is founded later" : null], ["Clans", clans.length ? joinList(clans.map((x) => x.n)) : "None that people have heard of"], ["Chakra", V.bias + " Release is a little more common here than elsewhere"]]} /></Box>} />
    {!wild && !n && hasCulture(V.id) && <Box accent={V.accent} data-about="culture"><Title>Life in {V.name}</Title><Culture vid={V.id} name={V.name} accent={V.accent} short /></Box>}
  </div>;
}
