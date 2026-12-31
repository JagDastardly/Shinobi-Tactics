/* Where something happens. One rule for every picture of an event, in this order:
     1. what the line says about it: a village of the scene ("v"), the country of its place ("o", "@pl"), or where the one it is about lives ("p", for weddings, funerals and visits)
     2. a place with a name in the text, when it says that you are there
     (a mission outside the village is always in the country of its place: s.trip)
     3. for somebody without a village, the town in which they work now. Whoever becomes better known has to go farther away
     4. home
   The country then decides the landscape, the plants, the houses, the rooms and the weather (ui/lands.js, ui/town.js, ui/paperRooms.js, data/regions.js) */
import { INSTEAD, WORDS } from "../data/regions.js";
import { PLACES, TOWNS, VILLAGE_OF_PLACE } from "./facts.js";
import { builtOf } from "./building.js";
import { placeIn } from "./made.js";
import { VILLAGES } from "../data/villages.js";

export const exists = (c, v) => !!v && ((c.founded && v === c.village) || VILLAGES.some((q) => q.id === v) || !!placeIn(c, v) || v === "iron");
/* where somebody lives. A person without a village of their own lives where you do */
export const homeOf = (c, p) => (p && p.vid && exists(c, p.vid) ? p.vid : base(c));
/* The towns in which somebody without a village can work, one after the other: the first is close to home, and whoever is known there has to go to the next one (roadClosed in life/road.js) */
const ROAD = {
  konoha: [["konoha", "Tanzaku Town"], ["konoha", "Otafuku Gai"], ["yu", "Yumoto"], ["suna", "Karekawa"]], suna: [["suna", "Karekawa"], ["konoha", "Shukuba Town"], ["kusa", "Kayano"], ["ame", "Shigure"]],
  kiri: [["kiri", "Moya village"], ["uzu", "Isobe"], ["konoha", "the harbor at Degarashi"], ["yu", "Yunohana"]], kumo: [["kumo", "Hibari village"], ["yu", "Yunohana"], ["konoha", "Shukuba Town"], ["taki", "Mizuochi"]],
  iwa: [["iwa", "Ganseki village"], ["kusa", "Ogihara"], ["taki", "Takitsubo"], ["ame", "Amagasa"]], ame: [["ame", "Amagasa"], ["kusa", "Kayano"], ["konoha", "Shukuba Town"], ["suna", "Kagero"]],
  taki: [["taki", "Mizuochi"], ["kusa", "Ogihara"], ["konoha", "Otafuku Gai"], ["oto", "Tanbo"]], kusa: [["kusa", "Kayano"], ["konoha", "Shukuba Town"], ["taki", "Takitsubo"], ["ame", "Shigure"]],
  yu: [["yu", "Yumoto"], ["konoha", "Tanzaku Town"], ["oto", "Suzuna"], ["kumo", "Hibari village"]], oto: [["oto", "Suzuna"], ["yu", "Yunohana"], ["konoha", "Otafuku Gai"], ["kusa", "Kayano"]],
  uzu: [["uzu", "Shiomi"], ["konoha", "the harbor at Degarashi"], ["yu", "Yumoto"], ["kiri", "Moya village"]], yuki: [["yuki", "Shirasato"], ["kumo", "Hibari village"], ["yu", "Yunohana"], ["konoha", "the harbor at Degarashi"]],
};
export const roadTowns = (c) => ROAD[likeOf(c, c.homeland || c.village)] || ROAD.konoha;
export const roadAt = (c) => roadTowns(c)[(c.infamy || 0) >= 75 ? 3 : (c.infamy || 0) >= 50 ? 2 : (c.infamy || 0) >= 25 ? 1 : 0];
export const roadOf = (c) => roadAt(c)[0];
export const base = (c) => (c.rogue && !c.founded ? roadOf(c) : exists(c, c.village) ? c.village : c.founded ? c.village : "konoha");
const NAMES = Object.values(PLACES).concat(Object.values(TOWNS)).flat().filter((q, i, l) => l.indexOf(q) === i).sort((a, b) => b.length - a.length), safe = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const NEAR = new RegExp("(?<!back |home |came |come |was |were |fought |met )\\b(?:near|at|in|outside|behind|beside|on the way to|on|by|around) (" + NAMES.map(safe).join("|") + ")(?![\\w-])", "i");
/* the first place with a name at which the text puts you */
export function namedIn(text) { const m = NEAR.exec(String(text || "")); return m ? NAMES.find((n) => n.toLowerCase() === m[1].toLowerCase()) : null; }
export function whereOf(c, s, p, o) {
  const { h0, place0, wild } = o, at = VILLAGE_OF_PLACE(s.pl), named = wild && !s.pl ? namedIn(s.text) : null, land = named && VILLAGE_OF_PLACE(named);
  if (h0 === "v" && exists(c, s.vid)) return { host: s.vid }; if (h0 === "o" && exists(c, at)) return { host: at }; if (h0 === "p") return { host: homeOf(c, p) }; if (h0 && h0.length > 1 && exists(c, h0)) return { host: h0 };
  if ((/@pl/.test(place0) || (s.trip && place0 && !["village", "~"].includes(place0))) && exists(c, at)) return { host: at }; if (land) return { host: land, pl: named }; return { host: base(c) };
}
/* what stands in for a place that a country does not have */
export const fitting = (host, place, text) => { const to = (INSTEAD[host] || {})[place]; return to && !(WORDS[place] && WORDS[place].test(String(text || ""))) ? to : place; };
/* the colors of a country, also of the one in which a village of a player lies */
export function airFor(c, host) { const m = placeIn(c, host); return m ? { like: m.like === "yuki" || m.spot === "snow" ? "yuki" : { tea: "kusa", rivers: "konoha", bears: "taki" }[m.spot] || m.like, roof: m.color } : host; }
export const likeOf = (c, host) => { const a = airFor(c, host); return typeof a === "string" ? a : a.like || "konoha"; };
/* everything a room or a grave has to know about the country outside (ui/moments.js) */
export const landFor = (c, host) => ({ air: airFor(c, host), built: builtOf(c, host), like: likeOf(c, host) });
/* what kind of place a name stands for */
const KINDS = [[/pass|canyon|wall|terraces|gorge|ridge|glacier|cliff|stairs/i, "pass"], [/harbor|strait|island|reef|lighthouse|bay|shore|coast|shipping|waves/i, "harbor"], [/river|ford|bridge|falls|crossing/i, "river"], [/woods|forest|pines|tree|cloud road/i, "forest"], [/dunes|flats|salt road|Roran/i, "dunes"], [/springs|wells|steam|sulfur/i, "springs"], [/mine|quarry|tunnel|station/i, "mine"], [/fields|grass|gardens|Inaho/i, "fields"], [/inn/i, "inn"], [/road|border|front line|sledge/i, "post"], [/lake|flooded|mangrove/i, "marsh"]];
export const placeKind = (pl) => { const t = String(pl || ""); const k = KINDS.find(([r]) => r.test(t)); return k ? k[1] : t ? "market" : "wild"; };
