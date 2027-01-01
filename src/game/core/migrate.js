/* Bringing an old save up to date.
   Add a step to STEPS when a new version needs something older saves do not have. Each step
   runs once per save, in order; a step that throws is skipped and tried again next time. */
import { apart } from "../systems/apart.js";
import { isWoman } from "../data/looks.js";
import { ownNames } from "../world/village.js";
import { fillFolk } from "../systems/clanlife.js";
import { meetYear } from "../systems/peers.js";
import { catchUp } from "../systems/lived.js";
import { renew } from "../world/figures.js";
import { mendPractice } from "./practice.js";
import { settleClan } from "../systems/clan.js";
import { registerClanKG } from "../clans/founding.js";
import { ask, knows } from "../systems/registry.js";
import { UNLOCKS, lookFor, noteEarned, scarOn, wardrobe } from "../data/looks.js";
import { CANON_TEMPER, CANON_WAY } from "../data/nindo.js";
import { tidy } from "./text.js";
import { mendRisen, mendWorld, within } from "./made.js";
import { BUILT, GROUND_OF, mendBuilt } from "../data/builds.js";
import { mendMore } from "./genesMore.js";
import { bornWith, graft, setTemper, temperOf, temperPick } from "../systems/nature.js";
import { fit } from "./know.js";
import { keepRule } from "./relblood.js";
import { settleGenes, settleKin } from "./kin.js";
import { mendAges } from "../world/ages.js";
import { GATE } from "../data/gates.js";

const arr = (c, ...ks) => ks.forEach((k) => { if (!Array.isArray(c[k])) c[k] = []; });
const obj = (c, k, d) => { if (!c[k] || typeof c[k] !== "object") c[k] = d; };

/* fields every screen assumes are there. Checked on every load, whatever the version */
function shape(c) {
  if (!c.hist) { c.hist = 1; c.noSnow = 1; } /* before 22 there was no Yukigakure, and a village does not appear in the past of a life that has begun */
  arr(c, "natures", "jutsu", "titles", "kids", "news", "dead", "roster", "perks", "bounties", "defeated", "destroyed", "lineage", "razed", "coalition", "warTitles", "broken", "extinct");
  /* children who were called after their parent's first name: "Goro Kanade" of the Yuki. Those nobody has played yet get the right name */
  if (c.name && !/\s/.test(c.name.trim()) && c.clan && c.clan !== "Civilian-born" && !c.family) { c.family = c.clan; const was = " " + c.name.trim(); c.kids.forEach((k) => { if (!k || !k.name || !k.name.endsWith(was)) return; const old = k.name, now = old.slice(0, -was.length) + " " + c.clan; k.name = now; (c.marks || []).forEach((m) => { if (m.n === old) m.n = now; }); (c.facts || []).forEach((f) => { if (f.who === old) f.who = now; }); if (c.mem && c.mem[old]) { c.mem[now] = c.mem[old]; delete c.mem[old]; } if (c.rule && c.rule.successor === old) c.rule.successor = now; }); }
  else if (c.name && !c.family && c.clan && c.clan !== "Civilian-born" && (c.lineage || []).length && (() => { const p = c.lineage[c.lineage.length - 1].name; return !/\s/.test(p) && c.name.endsWith(" " + p); })()) c.family = c.clan;
  obj(c, "items", {}); obj(c, "gear", { weapon: null, armor: null }); obj(c, "mastery", {}); obj(c, "kages", {}); obj(c, "line", {}); obj(c, "daimyo", {}); obj(c, "clanHeads", {});
  obj(c, "rule", { built: [], allies: [], apprentice: null, successor: null });
  obj(c, "cheats", { god: false, infActions: false, oneShot: false });
}

/* The save that is open when the page loads is read before any system exists. What only a system can do waits in c.late until
   they are all there, and then systems/index.js does it */
function late(name, c, log) { if (!knows(name)) { c.late = (c.late || []).concat(name); return; } const L = []; ask(name, c, name === "ages" ? log : L); if (Array.isArray(log)) L.forEach((e) => log.push({ ...e, age: c.age })); }
export function settle(save) { const c = save && save.c; if (!c) return; within(c, () => { const l = c.late || []; delete c.late; l.forEach((n) => { try { late(n, c, save.log); } catch (e) { console.warn("late step " + n + " failed", e); } }); if (c.crush && !c.crush.gender) c.crush.gender = isWoman(c.crush.name) ? "f" : "m"; ask("inventions", c); /* techniques of your own were not in the lists after a reload */ ask("fullPupils", c); if (c.year && c.alive !== false && !c.madara) ask("roots", c); }); }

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
  /* 7: 19. Techniques belong to somebody now. Whoever already knew one keeps it, and does it as well as they ever did.
     The chains were filed under the Japanese name for Storm Release */
  (c) => {
    if (c.kg === "Ranton Chains") c.kg = "Sealing Chains"; if (Array.isArray(c.natures)) c.natures = c.natures.map((n) => (n === "Ranton Chains" ? "Sealing Chains" : n));
    if (!c.arts) { c.arts = {}; Object.entries(c.sealMastery || {}).forEach(([n, k]) => { c.arts[n] = Math.min(40, 3 + k * 2); }); (c.jutsu || []).forEach((n) => { if (!c.arts[n] && c.age >= 14) c.arts[n] = Math.min(16, (c.age - 12) * 0.8); }); }
    /* whoever was born a prodigy before 19 keeps the doors that opened for them. Tries at a power count as work on its path */
    if ((c.traits || []).some((t) => t.id === "prodigy")) c.oldFate = true; if (c.senjuCells) c.oldCells = true; c.destiny0 = c.destiny0 || c.destiny; if (c.stats) ask("oldTries", c);
    const kept = (c.jutsu || []).filter((n) => fit(c, n) < 1); if (kept.length) c.oldArts = [...new Set((c.oldArts || []).concat(kept))];
  },
  /* 8: 19.1. Children who were stronger than any child can be: the family, students, the village roll, and you */
  (c, log) => { late("ages", c, log); },
  /* 9: 20. The office has its real name now, also in a quarrel that is still going on */
  (c) => { (((c.ag || {}).civil) || []).forEach((w) => { if (w && w.b === "the tower") w.b = "the Kage's office"; }); },
  /* 10: 20. Every clan keeps something. Whoever is old enough gets it now, with a reason */
  (c, log) => { late("keepOld", c, log); },
  /* 11: 20. Genes. Everybody is written down as they look now, so that the children of an old save keep their faces */
  (c) => { settleGenes(c, true); },
  /* 12: 23. Grandparents, aunts, uncles and cousins are written down, so that they stay the same people from one year to the next */
  (c) => { settleKin(c); },
  /* 13: 23. The names that people gave to certain years had reasons that were never true */
  (c) => { mendAges(c); },
  /* 14: 23. Brothers and sisters have lived all these years as well, and whoever was handed a family has had a squad and a teacher (systems/siblings.js, systems/oldsquad.js) */
  (c, log) => { late("sibLives", c, log); late("oldSquad", c, log); },
  /* 15: 23.1. Nobody is married before they are grown up (systems/grownTies.js) */
  (c, log) => { late("grownTies", c, log); },
  /* 16: 24.0. Some families have eyes that nobody could choose, and a look that was written down showed ordinary ones instead. Now they can be chosen. In a life that has begun before, these people go on looking as everybody knows them */
  (c) => { const ODD = ["calm", "keen", "bright", "elegant"], seen = new Set(), walk = (o, d) => { if (!o || typeof o !== "object" || d > 9 || seen.has(o)) return; seen.add(o); if (typeof o.eyes === "string" && o.hairF && ODD.includes(o.eyes)) o.eyes = "open"; Object.values(o).forEach((v) => walk(v, d + 1)); }; walk(c, 0); },
];
export const SAVE_STEP = STEPS.length;

/* numbers that have gone bad poison everything they touch, so they are reset on the way in */
function mendNumbers(c) {
  const fix = (o, k, d) => { if (o && k in o && (typeof o[k] !== "number" || !Number.isFinite(o[k]))) o[k] = d; };
  ["age", "health", "standing", "infamy", "ryo", "actions", "missions", "kills", "wins"].forEach((k) => fix(c, k, k === "health" || k === "standing" ? 50 : 0));
  if (c.stats) Object.keys(c.stats).forEach((k) => fix(c.stats, k, 20));
}

export function migrate(save) {
  if (save && save.c && save.c.madeWorld) { const w = mendWorld(save.c.madeWorld); if (w) save.c.madeWorld = w; else delete save.c.madeWorld; } /* a save can come from anybody */
  if (save && save.c && save.c.risen) { const r = mendRisen(save.c.risen); if (r) save.c.risen = r; else delete save.c.risen; }
  return within(save && save.c, () => { /* first of all, nobody is somebody else */ try { if (save && save.c && save.c.year && !save.c.madara) apart(save.c); } catch (e) { if (typeof console !== "undefined") console.warn("names", e); } const s = bring(save); try { if (s && s.c && s.c.year && !s.c.madara) { renew(s.c); keepRule(s.c); if (s.c.age >= 6 && s.c.alive !== false && !s.c.peers) meetYear(s.c, true); (s.c.kids || []).forEach((k) => catchUp(s.c, k)); if (s.c.alive !== false) ask("roots", s.c); } } catch (e) { console.warn("the people of the year could not be found", e); } return s; });
}
/* what a village of your own is built of, and the way of life it took over. Only words from the lists get through */
function mendBuildings(c) {
  [c.camp, c.founded].forEach((o) => { if (!o || typeof o !== "object") return; if (o.built) { const b = mendBuilt(o.built); if (b) o.built = b; else delete o.built; } ["like"].forEach((k) => { if (o[k] !== undefined && !(typeof o[k] === "string" && Object.prototype.hasOwnProperty.call(BUILT, o[k]))) delete o[k]; }); if (o.spot !== undefined && o.spot !== null && !(typeof o.spot === "string" && Object.prototype.hasOwnProperty.call(GROUND_OF, o.spot))) delete o.spot; });
  if (c.sug && typeof c.sug !== "object") delete c.sug;
  const w = c.web; if (w !== undefined && !(w && typeof w === "object" && w.p && w.k && w.had && ["t", "s", "g"].every((k) => Array.isArray(w[k])))) delete c.web; /* the people around you (core/web.js) */
}
/* beards, gray hair, ears, eyes and Toad people in the genes of everybody who has some (core/genesMore.js) */
function mendGenes(c) { const on = (p) => { if (p && p.genes && p.genes.x) { const x = mendMore(p.genes.x); if (x) p.genes.x = x; else delete p.genes.x; } }; on(c); [c.spouse, c.sibling, c.mate0, (c.parents || {}).m, (c.parents || {}).f].forEach(on); [c.kids, c.sibs, c.team].forEach((l) => (Array.isArray(l) ? l : []).forEach(on)); }
/* Until the first downloads of 24.0 the years that a technique had taken off a life were a chance to fall over dead, every year from thirty on and whatever the health was.
   Now they only make old age begin earlier (core/years.js), and the first five Gates take none. Whoever died of it in the life that is open lives on */
const DROPPED = "died young, because forbidden techniques";
function mendYears(save) {
  const c = save.c, arts = ["jutsu", "load"];
  if (c.alive === false && String(c.cause || "").startsWith(DROPPED)) { c.alive = true; delete c.cause; if (Array.isArray(save.log)) { save.log = save.log.filter((x) => !(x && String(x.txt || "").includes(DROPPED))); save.log.push({ txt: "You were in bed with a fever for a month, and everybody feared the worst. Then it was over, and you got up again.", k: "g", age: c.age }); } }
  if (c.lifespan < 0 && !c.lostTo) { const was = (c.gates || 0) >= 7 ? 3 : (c.gates || 0) >= 4 ? 2 : 0; c.lifespan = Math.min(0, c.lifespan + was) || 0; c.lostTo = (c.gates || 0) >= 7 && c.lifespan < 0 ? { "the Gates": Math.min(3, -c.lifespan) } : {}; }
  /* the eighth Gate used to be a day of training. It is opened in a fight now, and hardly anybody lives through it */
  /* the techniques that need a Gate come with it now. Whoever has the Gate has them */
  for (let k = 1; k <= Math.min(7, c.gates || 0); k++) GATE[k].arts.forEach((n) => { if (!(c.jutsu || []).includes(n)) c.jutsu = (c.jutsu || []).concat([n]); });
  if (c.gates === 8) c.gates = 7; arts.forEach((k) => { if (Array.isArray(c[k]) && c[k].includes("Gate of Death")) c[k] = c[k].filter((n) => n !== "Gate of Death"); });
}
function bring(save) {
  if (!save || !save.c) return save;
  const c = save.c;
  /* a question of the village from before 23 says nothing about where it comes from. It is asked again when there is a reason */
  if (c.dilemma === "hardq" && (c.dilemmaCtx || {}).is !== 23) { c.dilemma = null; c.dilemmaCtx = null; }
  /* in 24.0 a hunt did not hear that somebody with a name of their own had been taken alive, and began the same fight again */
  { const e = c.hunt && c.hunt.e; if (e && e.id && ((c.held || []).includes(e.id) || (c.dead || []).includes(e.id))) c.hunt = null; }
  mendYears(save); shape(c); mendNumbers(c); mendBuildings(c); mendGenes(c); mendPractice(c, c.load);
  for (let v = c.sv || 0; v < STEPS.length; v++) {
    try { STEPS[v](c, save.log); c.sv = v + 1; } catch (e) { console.warn("save step " + (v + 1) + " failed", e); break; }
  }
  try { ownNames(c); fillFolk(c); } catch (e) { console.warn("two people with one name", e); }
  /* techniques that only this family has are written into the lists before anything reads them */
  try { if (c.myClan) registerClanKG(c); ask("inventions", c); } catch (e) { console.warn("a family technique could not be read", e); }
  return save;
}
