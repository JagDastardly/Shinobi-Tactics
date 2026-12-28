/* Where somebody you meet in a fight is from, and whether they have turned their back on it. It decides what is on their headband:
   the mark of that village, with a scratch through it for a missing-nin, or no headband at all */
import { NAMED } from "../data/shinobi.js";
import { VILLAGES } from "../data/villages.js";
import { hasDefected, namedVillage } from "./named.js";
import { villageExists } from "./kagelines.js";
import { MARKS } from "../data/marks.js";
import { pick } from "../core/helpers.js";

/* the ones who left, but who are not on the rolls that world/named.js keeps */
const LEFT = { madara: 893, konan: 970, pain: 970, zabuza: 990, sasuke: 997, kabuto: 985, obitoYoung: 971, madaraRe: 893 };
export const leftHome = (c, id) => hasDefected(c, id) || (LEFT[id] !== undefined && c.year >= LEFT[id]);
/* they fight for money, or for nobody: no village has ever given them anything */
const NONE = ["bandit", "thug", "beast", "beastRaw", "samurai", "classmate"], GONE = ["missing", "akatsuki"], HOME = { swordsman: "kiri", puppet: "suna" };
/* stories that say it themselves: a story's title, or the id of a mission in data/cases.js. 1: they have left it */
const TOLD = { "Blade of the Mist": () => ["kiri", 1], "The Puppet Workshop": () => ["suna", 1], body: () => ["kumo"], marriagehy: () => ["kumo"], student: (c, key) => [c.village, key !== "hunter"] };
const idOf = (x) => (VILLAGES.find((v) => v.id === x || v.name === x || "the " + v.land === x) || {}).id;
export const homes = (c, own) => VILLAGES.map((v) => v.id).filter((v) => villageExists(c, v) && (own || v !== c.village));
/* everybody you know, by name */
const known = (c, n) => (n ? [].concat(c.team || [], c.gone || [], c.formerStudents || [], c.students || [], c.sensei || [], c.rival || [], c.sibling || [], c.sibs || [], c.spouse || [], c.kids || [], c.booked || []).find((p) => p && p.name === n) : null);
/* → { band: a key of data/marks.js, "blank" before there were villages, or null for no headband, cut: scratched } */
export function homeOf(c, key, cx, near, name) {
  const out = (v, cut) => ({ band: v === c.village && c.founded ? (c.founded.sign ? "sign:" + c.founded.sign : "own") : v && MARKS[v] ? (villageExists(c, v) ? v : "blank") : null, cut: !!cut }), T = cx || {};
  if (NAMED[key]) return out(namedVillage(key), leftHome(c, key)); if (NONE.includes(key)) return out(null);
  const p = known(c, name); if (p) return out(p.vid || p.fromVid || c.village, p.rogue || p.rogueY || (c.booked || []).includes(p));
  const b = T.type === "bounty" ? (c.bounties || [])[T.i] : null; if (b && idOf(b.from)) return out(idOf(b.from), true);
  const told = TOLD[(T.story || {}).t] || TOLD[String(T.aim || "").split(":")[0]], l = homes(c), any = () => pick(l.length ? l : ["konoha"]);
  if (told) return out(...told(c, key));
  const job = ["mission", "crime", "bounty", "patrol", "field", "folk"].includes(T.type);
  if (HOME[key]) return out(HOME[key], job); if (GONE.includes(key) || T.type === "bounty") return out(pick(homes(c, true).length ? homes(c, true) : ["konoha"]), true);
  /* whoever hunts somebody who has left is from the village that was left */
  if (c.rogue && ["hunter", "guard", "anbu"].includes(key)) return out(c.village); if (["proving", "chunin", "exam", "trial", "spar", "coup", "waykage", "clanchallenge"].includes(T.type) && !T.vid) return out(T.type === "chunin" || T.type === "exam" ? any() : c.village);
  const v = near || T.vid; return out(v && (v !== c.village || !job) ? v : any());
}
