/* The Kage summit */
import "../world/calendar.js"; /* load order: keep this line first */
import { lvlOf } from "../world/calendar.js";
import { GREAT_VILLAGES, VILLAGES } from "../data/villages.js";
import { NAMED, eraOf, freshName, newsItem } from "../data/shinobi.js";
import { accordOn } from "./scales.js";
import { villageExists } from "../world/kagelines.js";
import { P, pick, roll, rr } from "../core/helpers.js";
import { there } from "../world/incidents.js";

/* ============================ THE KAGE SUMMIT ============================
   The five meet every so often, and for a missing-nin that is every person who
   signed your death warrant standing in one building with a handful of guards.
   The summit exists in the world whether or not you go near it; if you do, it
   becomes a board of targets rather than a single fight. */
export const SUMMIT_SITES = ["the Land of Iron", "the neutral hall at Tetsu", "a fortified inn on the Iron road", "the old daimyo's winter palace"];

export const SUMMIT_AGENDAS = [
  "the tailed beasts, and who is holding which",
  "a missing-nin problem none of them will name out loud",
  "the border seals, for the fourth time this decade",
  "an organisation that has started taking jinchuriki",
  "whether the last war's terms are worth keeping",
];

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
    agenda: (c.summitOpen && c.summitOpen.agenda) || pick(SUMMIT_AGENDAS), year: c.year,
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
    if (!c.summitOpen.raided) newsItem(c, "The summit at " + c.summitOpen.site + " has broken up. The communiqu\u00e9 runs to one paragraph and says nothing.", "THE COURTS");
    c.summitOpen = null;
    c.summit = null;
  }
  if (c.summitOpen || c.summit) return;
  const seats = VILLAGES.filter((v) => GREAT_VILLAGES.includes(v.id) && there(c, v.id) && c.kages[v.id]);
  if (seats.length < 3) return;
  if (!roll(accordOn(c, "summits") ? 20 : 9)) return;
  const site = pick(SUMMIT_SITES), agenda = pick(SUMMIT_AGENDAS);
  c.summitOpen = { site, agenda, from: c.year, until: c.year + 1, raided: false };
  newsItem(c, "The five have called a Kage Summit at " + site + ", over " + agenda + ". Every seat will be filled and every one of them is bringing guards.", "THE COURTS", true);
  P(L, "A Kage Summit has been called at " + site + "." + (c.rogue ? " Every person who signed your death warrant will be in one building." : ""), c.rogue ? "e" : "n");
}
