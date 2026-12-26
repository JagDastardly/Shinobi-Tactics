/* What the world remembers. Eight numbers from 0 to 100, in c.world.strain, that nothing shows and nothing uses yet. A later update can let a
   great danger grow out of the highest of them, so that it comes from what happened in this world and not out of nowhere.
   Each year every number moves a tenth of the way toward what the world looks like now, so one bad year is not a crisis and a long age of
   peace heals. Anything may add to one directly: ask("strain", c, "dead", 6). They stay with the world when you play on as your heir.
   Being good at something is never a reason for a number to rise. Only what somebody does to others is.
   beasts  how many tailed beasts are held by one organization
   dead    how far forbidden techniques have spread
   thirst  how much chakra is stored, drained and sold
   graves  how many people the wars have left without a home
   fear    how afraid people are of bloodlines, after what was done to clans
   land    how much land has been ruined
   sky     how much has reached the people beyond the moon
   crown   how far one country is ahead of the others */
import { onYear, provide } from "./registry.js";

export const STRAINS = ["beasts", "dead", "thirst", "graves", "fear", "land", "sky", "crown"];
const lid = (n) => Math.max(0, Math.min(100, Math.round(n * 10) / 10)), size = (l) => (Array.isArray(l) ? l.length : 0);
/* a life without a world yet has none, and must not be given an empty one: others make it properly (world/incidents.js) */
export const strainOf = (c) => { const W = c.world; return W && (W.strain = W.strain || Object.fromEntries(STRAINS.map((k) => [k, 0]))); };
export function strain(c, k, n) { const s = strainOf(c); if (!s || !STRAINS.includes(k) || typeof n !== "number" || !isFinite(n)) return null; return (s[k] = lid((s[k] || 0) + n)); }
/* where each number would settle if the world stayed as it is */
export function pull(c) {
  const W = c.world || {}, lands = Object.values(W.lands || {}).filter((l) => l && typeof l.prosper === "number"), away = (W.refugees || []).filter((r) => !r.settled).reduce((a, r) => a + (r.n || 0), 0), wars = (W.wars || []).filter((w) => w.years > 0).length + (c.war ? 1 : 0), rich = lands.map((l) => l.prosper).sort((a, b) => b - a);
  return { beasts: size(W.akTaken) * 11, dead: ((c.jutsu || []).includes("Edo Tensei") ? 30 : 0) + ((c.legacy || {}).jutsu || []).filter((n) => n === "Edo Tensei").length * 15, thirst: 0, graves: away * 1.2 + wars * 6,
    fear: new Set((c.extinct || []).concat(c.broken || [])).size * 7, land: lands.filter((l) => l.burned || l.rebuild > 0).length * 9 + size(c.razed) * 8 + (W.places || []).filter((p) => p && p.kind === "battlefield" && ((p.hist || [])[0] || {}).y > (c.year || 0) - 40).length * 2, sky: (c.fruit ? 60 : 0) + (c.sixPaths ? 25 : 0) + ((c.eye || {}).rinnegan ? 15 : 0), crown: size(W.annexed) * 14 + (rich.length > 2 ? Math.max(0, rich[0] - rich[1] - 15) * 1.5 : 0) };
}
export function strainYear(c) { const s = strainOf(c); if (!s) return null; const t = pull(c); STRAINS.forEach((k) => { const now = typeof s[k] === "number" && isFinite(s[k]) ? s[k] : 0; s[k] = lid(now + (lid(t[k] || 0) - now) * 0.1); }); return s; }
onYear("strains", (c) => { if (!c.watching) strainYear(c); });
provide("strain", strain);
