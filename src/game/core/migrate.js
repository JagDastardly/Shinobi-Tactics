/* Bringing an old save up to date.
   Add a step to STEPS when a new version needs something older saves do not have. Each step
   runs once per save, in order; a step that throws is skipped and tried again next time. */
import { settleClan } from "../systems/clan.js";
import { UNLOCKS, lookFor, noteEarned, scarOn, wardrobe } from "../data/looks.js";
import { CANON_TEMPER, CANON_WAY } from "../data/nindo.js";
import { tidy } from "./text.js";
import { bornWith, graft, setTemper, temperOf, temperPick } from "../systems/nature.js";

const arr = (c, ...ks) => ks.forEach((k) => { if (!Array.isArray(c[k])) c[k] = []; });
const obj = (c, k, d) => { if (!c[k] || typeof c[k] !== "object") c[k] = d; };

/* fields every screen assumes are there. Checked on every load, whatever the version */
function shape(c) {
  arr(c, "natures", "jutsu", "titles", "kids", "news", "dead", "roster", "perks", "bounties", "defeated", "destroyed", "lineage", "razed", "coalition", "warTitles", "broken", "extinct");
  obj(c, "items", {}); obj(c, "gear", { weapon: null, armor: null }); obj(c, "mastery", {}); obj(c, "kages", {}); obj(c, "line", {}); obj(c, "daimyo", {}); obj(c, "clanHeads", {});
  obj(c, "rule", { built: [], allies: [], apprentice: null, successor: null });
  obj(c, "cheats", { god: false, infActions: false, oneShot: false });
}

const STEPS = [
  /* 1: a marker for saves from before saves were numbered; shape() does the work */
  () => {},
  /* 2: names written into the record before the article fix */
  (c, log) => {
    (c.chron || []).forEach((e) => { e.txt = tidy(e.txt); });
    (c.news || []).forEach((e) => { e.txt = tidy(e.txt); });
    (c.chains || []).forEach((e) => { if (e.name) e.name = tidy(e.name); });
    (log || []).forEach((e) => { e.txt = tidy(e.txt); });
  },
  /* 3: everybody has a face now. Whoever was already alive keeps one that goes with their name */
  (c) => { if (!c.look) { c.look = lookFor(c); (c.injuries || []).forEach((x) => scarOn(c, x.id)); } },
  /* 4: grades, traits and Destiny. Nobody loses anything they already had */
  (c) => { if (c.stats) graft(c); },
  /* 5: compounds are made of buildings. Levels already paid for can be spent again on whichever you like */
  (c) => { settleClan(c); },
  /* 6: everybody was born with something good and something bad, has a temperament from four, and swears a Ninja Way as a
     Genin. Whatever is missing is filled in or asked for once. Looks opened in any life used to be open to all of them:
     a family keeps what it could already wear, and what is personal is worked out from what this life has done */
  (c) => {
    if (!c.stats || !c.traits) return;
    const canon = !!c.canonId; if (!canon) bornWith(c.traits.map((t) => t.id)).forEach((id) => { if (!c.traits.some((t) => t.id === id)) c.traits.push({ id, lv: 0, xp: 0, y: 0, from: "birth" }); });
    if (canon && CANON_TEMPER[c.canonId] && !temperOf(c)) setTemper(c, CANON_TEMPER[c.canonId]);
    if (c.age >= 4 && c.alive !== false && !temperOf(c) && c.canonId !== "madara") c.temperAsk = temperPick(null);
    if (c.rank >= 2 && c.alive !== false && !c.nindo) { if (canon && CANON_WAY[c.canonId]) c.nindo = { id: CANON_WAY[c.canonId], y: c.year }; else c.nindoAsk = 1; }
    (c.vendettas || []).forEach((v) => { if (!v.ended && v.surname && v.surname === c.clan) { v.ended = c.year; v.how = "settled"; } }); /* a clan at feud with itself, before 17.5 */
    c.fam = c.fam || {}; wardrobe().got.forEach((k) => { const f = k === "rogue" ? "left" : k; if (UNLOCKS[f] && UNLOCKS[f].fam && !c.fam[f]) c.fam[f] = { by: null, y: null }; }); noteEarned(c);
    c.cameFrom = 1; /* played before 17.5: told once that things have moved */
    c.lostMates = (c.team || []).filter((t) => t && t.alive === false).length;
  },
];
export const SAVE_STEP = STEPS.length;

/* numbers that have gone bad poison everything they touch, so they are reset on the way in */
function mendNumbers(c) {
  const fix = (o, k, d) => { if (o && k in o && (typeof o[k] !== "number" || !Number.isFinite(o[k]))) o[k] = d; };
  ["age", "health", "standing", "infamy", "ryo", "actions", "missions", "kills", "wins"].forEach((k) => fix(c, k, k === "health" || k === "standing" ? 50 : 0));
  if (c.stats) Object.keys(c.stats).forEach((k) => fix(c.stats, k, 20));
}

export function migrate(save) {
  if (!save || !save.c) return save;
  const c = save.c;
  shape(c); mendNumbers(c);
  for (let v = c.sv || 0; v < STEPS.length; v++) {
    try { STEPS[v](c, save.log); c.sv = v + 1; } catch (e) { console.warn("save step " + (v + 1) + " failed", e); break; }
  }
  return save;
}
