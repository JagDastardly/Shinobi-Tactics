/* Step 1: somebody of your own, or somebody from the story */
import React, { useMemo, useState } from "react";
import { T } from "../../core/theme.js";
import { BEASTS, VILLAGES, tailed } from "../../data/villages.js";
import { ERAS } from "../../data/shinobi.js";
import { randomLook } from "../../data/looks.js";
import { CANON_STARTS, SQUADS } from "../../life/starts.js";
import { joinList } from "../../war/greatwars.js";
import { Crest } from "../../ui/art.jsx";
import { Figure } from "../../ui/look.jsx";
import { Box, DARK, Facts, Head, Pick, Spread, Title, startOf } from "./parts.jsx";

const STORY = CANON_STARTS.filter((x) => x.era), KINDS = [["born", "Grow up as", "You are born as them, and everything after that is up to you."], ["kage", "Become Kage as", "You grow up as well, and the village elects you in the year it did in the story."]];
export function StartAs({ draft, set, accent }) {
  const cs = startOf(draft), own = !cs.era, [open, setOpen] = useState(!own), [era, setEra] = useState(own ? "all" : cs.era), look = useMemo(() => randomLook("somebody" + Math.floor(Math.random() * 9999), {}), []);
  const eras = ERAS.filter((e) => STORY.some((x) => x.era === e.id)), take = (x) => set({ canon: x.id, ...(x.era ? { era: x.era, village: x.village, clan: x.clan } : { clan: own ? draft.clan : "__random" }) }), beast = cs.beast && BEASTS.find((b) => b.id === cs.beast), V = VILLAGES.find((v) => v.id === cs.village);
  return <div className="in-rise">
    <div className="cr-two">
      <Pick on={own && !open} accent={accent} data-canon="own" onClick={() => { setOpen(false); take(CANON_STARTS[0]); }}><span className="cr-art"><Figure look={look} w={92} h={128} scene="day" /></span><span><b>Somebody new</b><i>{CANON_STARTS[0].d} Everything else is decided by chance, and by what you do.</i></span></Pick>
      <Pick on={open} accent={accent} data-do="story" aria-expanded={open} onClick={() => setOpen(true)}><span className="cr-art cr-crests" style={{ color: accent }}>{["konoha", "suna", "kiri", "kumo"].map((v) => <Crest key={v} vid={v} size={34} color="currentColor" />)}</span><span><b>Somebody from the story</b><i>{own ? STORY.length + " lives, from Hashirama Senju to Sarada Uchiha. Name, family and talents are given." : "You have chosen " + cs.n + "."}</i></span></Pick>
    </div>
    {open && <>
      <div className="cr-chips" role="group" aria-label="Era">{[["all", "Every era"]].concat(eras.map((e) => [e.id, e.n])).map(([id, n]) => <button key={id} aria-pressed={era === id} data-era={id} onClick={() => setEra(id)} style={{ background: era === id ? accent : "var(--pr-card, rgba(10,12,19,.6))", color: era === id ? "var(--pr-inkey, #06070c)" : DARK.soft, borderColor: era === id ? accent : "var(--pr-line, rgba(255,255,255,.14))" }}>{n}</button>)}</div>
      <Spread className="cr-lives" top cols={1} items={KINDS.flatMap(([role, t, say]) => { const l = STORY.filter((x) => x.role === role && (era === "all" || x.era === era)); return l.length ? [{ k: role, wide: true, el: <Head s={say}>{t}</Head> }, ...l.map((x) => ({ k: x.id, on: draft.canon === x.id, el: <Pick on={draft.canon === x.id} accent={accent} data-canon={x.id} onClick={() => take(x)}><span className="cr-mark" style={{ color: draft.canon === x.id ? accent : DARK.dim }}><Crest vid={x.village} size={22} color="currentColor" /></span><span><b>{x.n}</b><em>{ERAS.find((e) => e.id === x.era).n}</em><i>{x.d}</i></span></Pick> }))] : []; })}
        box={own ? null : <Box accent={accent} data-story={cs.id}><Title>{cs.n}</Title><p className="cr-say" style={{ color: T.soft }}>{cs.d}</p><Facts rows={[["Born", ERAS.find((e) => e.id === cs.era).n + ", in " + (V ? V.name : "")], ["Clan", cs.clan === "Civilian-born" ? "None" : cs.clan + (cs.kg ? ", with " + cs.kg : "")], beast && ["Sealed inside", "The " + tailed(beast.tails) + ""], cs.jutsu && cs.jutsu.length && ["Learns early", joinList(cs.jutsu)], cs.squad && SQUADS[cs.squad] && ["Squad", SQUADS[cs.squad].n + ", under " + SQUADS[cs.squad].sensei + ". " + SQUADS[cs.squad].d]]} /></Box>} />
    </>}
  </div>;
}
