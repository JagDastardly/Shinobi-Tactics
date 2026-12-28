/* The Kage summit */
import "../world/calendar.js"; /* load order: keep this line first */
import { lvlOf } from "../world/calendar.js";
import { GREAT_VILLAGES, VILLAGES } from "../data/villages.js";
import { NAMED, eraOf, freshName, newsItem } from "../data/shinobi.js";
import { accordOn } from "./scales.js";
import { greatWarAt } from "../world/kagelines.js";
import { P, pick, roll, rr } from "../core/helpers.js";
import { there, vName2 } from "../world/incidents.js";
import { frictionOf, reasonsFor } from "../world/friction.js";
import { orgNow } from "../world/figures.js";
import { leftIn } from "../core/text.js";
import { leads } from "../core/leads.js";
import { ask } from "../systems/registry.js";

/* ============================ THE KAGE SUMMIT ============================
   The five meet every so often, and for a missing-nin that is every person who
   signed your death warrant standing in one building with a handful of guards.
   The summit exists in the world whether or not you go near it; if you do, it
   becomes a board of targets rather than a single fight. */
const at = (site) => (/^the Land /.test(site) ? "in " : "at ") + site;
export const SUMMIT_SITES = ["the Land of Iron", "the neutral hall at Tetsu", "a fortified inn on the Iron road", "the old daimyo's winter palace"];

/* what the five have to talk about. It is always something that is going on */
export const SUMMIT_AGENDAS = [
  (c) => { const l = GREAT_VILLAGES.filter((v) => there(c, v)), p = l.flatMap((a, i) => l.slice(i + 1).map((b) => [a, b, frictionOf(c, a, b).n])).sort((x, y) => y[2] - x[2])[0]; if (!p || p[2] < 42) return null; const R = reasonsFor(c, p[0], p[1], 1)[0]; return "the quarrel between " + vName2(p[0]) + " and " + vName2(p[1]) + (R ? ": " + R.t : ""); },
  (c) => { const n = ((c.world || {}).loose || []).length; return n ? (n === 1 ? "a tailed beast that nobody controls" : n + " tailed beasts that nobody controls") : null; },
  (c) => { const n = ((c.world || {}).akTaken || []).length; return n && orgNow(c) ? "the Akatsuki, who have caught " + (n === 1 ? "one tailed beast" : n + " tailed beasts") + " so far" : null; },
  (c) => { const w = ((c.world || {}).wars || []).find((x) => x.years > 0); return w ? "the war between " + vName2(w.a) + " and " + vName2(w.b) : null; },
  (c) => { const p = (c.strays || []).filter((q) => q.alive !== false && !q.st && q.lvl >= 66).sort((x, y) => y.lvl - x.lvl)[0]; return p ? p.name + ", who left " + vName2(p.vid) + leftIn(p) + " and has not been caught by anybody" : null; },
  (c) => (c.rogue && (c.infamy || 0) >= 50 ? c.name + ", whom every one of them wants" : null),
  (c) => { const r = ((c.world || {}).refugees || []).filter((x) => !x.settled).reduce((a, x) => a + x.n, 0); return r >= 15 ? "the " + (r * 1000).toLocaleString("en-US") + " people who have fled from war and hunger" : null; },
];
const topicOf = (c) => pick(SUMMIT_AGENDAS.map((f) => { try { return f(c); } catch (e) { return null; } }).filter(Boolean)) || null;

export function guardName(c, vid) {
  const v = VILLAGES.find((x) => x.id === vid);
  return freshName(c, null) + " of " + ((v && v.short) || "the guard");
}

/* the room, built the moment somebody decides to walk into it */
export function buildSummit(c) {
  const seats = VILLAGES.filter((v) => GREAT_VILLAGES.includes(v.id) && there(c, v.id) && c.kages[v.id]);
  const kages = seats.map((v) => {
    const k = c.kages[v.id];
    const nm = k.named && NAMED[k.named] ? NAMED[k.named] : null;
    return {
      kind: "kage", vid: v.id, name: k.name, title: k.title, id: k.named || null,
      lvl: nm ? lvlOf(c, k.named) : rr(84, 94), dead: false,
    };
  });
  const guards = [];
  seats.forEach((v) => {
    for (let i = 0; i < 2; i++) {
      guards.push({ kind: "guard", vid: v.id, name: guardName(c, v.id),
        title: "bodyguard to the " + (c.kages[v.id] || {}).title, id: null,
        lvl: rr(62, 76), dead: false });
    }
  });
  return {
    /* the same hall the paper announced, not a second one rolled on the spot */
    site: (c.summitOpen && c.summitOpen.site) || pick(SUMMIT_SITES),
    agenda: (c.summitOpen && c.summitOpen.agenda) || topicOf(c) || "the peace between the villages", year: c.year,
    kages, guards, alert: 0, crew: [], kills: [], started: false, over: false,
  };
}

export const summitLive = (s2) => (s2 ? s2.kages.filter((k) => !k.dead) : []);

export const summitGuards = (s2) => (s2 ? s2.guards.filter((g) => !g.dead) : []);

/* how hard the room is now that they know you are in it */
export const summitHeat = (s2) => (s2 ? Math.min(3, Math.floor(s2.alert / 2)) : 0);


/* the five call one every so often, and the paper carries it */
export function summitTick(c, L) {
  if (eraOf(c).hideVillages) return;
  if (c.summitOpen && c.year > c.summitOpen.until) {
    if (!c.summitOpen.raided) newsItem(c, "The Kage Summit " + at(c.summitOpen.site) + " is over. It was about " + c.summitOpen.agenda + ". " + (roll(50) ? "The five have agreed on what to do." : "The five have not agreed on anything."), "THE COURTS");
    c.summitOpen = null;
    c.summit = null;
  }
  if (c.summitOpen || c.summit) return;
  const seats = VILLAGES.filter((v) => GREAT_VILLAGES.includes(v.id) && there(c, v.id) && c.kages[v.id]);
  if (seats.length < 3) return;
  /* nobody sits down with the other side in the middle of a great war. In the last one all of them are on the same side */
  const G = greatWarAt(c.year); if (G && G.no < 4 && c.year < G.to) return;
  if (!roll(accordOn(c, "summits") ? 20 : 9)) return;
  const site = pick(SUMMIT_SITES), agenda = topicOf(c); if (!agenda) return;
  /* the same quarrel is not a reason to travel again after two years */
  const said = String(agenda).split(":")[0]; if (c.summitWas && c.summitWas.t === said && c.year - c.summitWas.y < 7) return; c.summitWas = { t: said, y: c.year };
  c.summitOpen = { site, agenda, from: c.year, until: c.year + 1, raided: false };
  newsItem(c, "The five Kage meet " + at(site) + " this year. They want to talk about " + agenda + ".", "THE COURTS", true);
  if (GREAT_VILLAGES.includes(c.village) && leads(c)) { ask("kageSummit", c, { at: at(site), about: agenda }); P(L, "You met the other four Kage " + at(site) + " this year, to talk about " + agenda + ".", "n"); return; }
  P(L, "The five Kage meet " + at(site) + " this year, to talk about " + agenda + "." + (c.rogue ? " Everybody who wants you dead will be in one building." : ""), c.rogue ? "e" : "n");
}
