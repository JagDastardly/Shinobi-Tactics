/* The years of your brothers and sisters. Until 22 one of them was a name with a button, the others were only in the family tree, and nothing ever happened to any of them.
   Now all of them live by the same rules as the people of your year (systems/peers.js): ranks or a trade, a wedding, children, and something they want. It is told in one line and is on their page.
   Illness, accidents and old age are in systems/wrongs.js, which counts all of them already. Their children are in c.kinW (core/kin.js) as your nieces and nephews, and are cousins of your heir.
     sibYear(c, s, quiet)   one year of one of them. s.log, s.rank, s.wed, s.job, s.pw, s.plain: never was a shinobi
     lifeOf(c, s)           what they do today, in a few words, for the lists
   Who they are: core/kin.js, sibsOf(c). */
import { own as ownName } from "../core/ids.js";
import { givenName, roll, rr } from "../core/helpers.js";
import { settleKin, sibAge, sibChild, sibsOf } from "../core/kin.js";
import { talentOf, topAt } from "../core/grown.js";
import { firstName } from "../core/text.js";
import { TEMPERS } from "../data/gifts.js";
import { NAMED_ID_BY_NAME, eraOf, rankLabel } from "../data/shinobi.js";
import { TRADES } from "../data/trades.js";
import { partnerOf } from "../core/drawn.js";
import { RANKS, aimOf, everyPeer, year1 } from "./peers.js";
import { onYear, provide } from "./registry.js";

const hash = (s) => { let h = 7; for (let i = 0; i < String(s).length; i++) h = (h * 31 + String(s).charCodeAt(i)) >>> 0; return h; };
/* the same dice as systems/roots.js, so that whoever has been a shinobi or a baker on their page stays one */
const plainIs = (c, s) => (s.plain !== undefined ? !!s.plain : c.clan === "Civilian-born" ? hash(s.name) % 100 >= 30 : hash(s.name + "s") % 100 >= 88);
function ready(c, s) {
  if (s.by === undefined) s.by = c.year - (sibAge(c, s) || c.age || 0); s.b = s.by; s.g = s.g || s.gender || "m"; if (!s.temper) s.temper = TEMPERS[hash(s.name + "t") % TEMPERS.length]; if (s.plain === undefined) s.plain = plainIs(c, s) ? 1 : 0; s.log = s.log || []; if (s.rank === undefined) s.rank = s.plain ? 0 : 1; if (!s.aim) s.aim = aimOf({ temper: s.temper, g: s.g, fam: 1, plain: !!s.plain }); if (s.pw === undefined) s.pw = 8;
}
/* somebody from the series has a life that is written down already (world/figures.js) */
const own = (c) => sibsOf(c).filter((s) => !s.id && !s.canon && !NAMED_ID_BY_NAME[s.name]);
const SKIP = ["death", "rogue", "quarrel", "wound", "out"];
export function sibYear(c, s, quiet) {
  const age = c.year - s.by; if (age < 11 || s.hostage || (s.st && s.st !== "out")) return null; const n0 = s.kids || 0, bond = s.bond, p = Object.assign(s, { age, b: s.by, alive: true, fam: 1, vid: s.vid || c.village });
  if (s.plain && !s.job && age >= 16) s.job = TRADES[Math.floor(talentOf({ name: s.name + "job" }) * TRADES.length)]; if (s.plain) s.pw = Math.min(s.pw, 20); const t = year1(c, p, quiet !== false, { skip: SKIP.concat(s.wed ? ["wed"] : []), wed: 1.8, plain: !!s.plain, keep: s.plain ? 1 : 0 }); if (bond !== undefined) s.bond = bond;
  if ((s.kids || 0) > n0) { const g = roll(50) ? "m" : "f", sur = (s.g === "f" && typeof s.wed === "string" && s.wed.includes(" ") ? s.wed : s.name).split(" ").slice(1).join(" "), n = ownName(givenName(g, [firstName(c.name)].concat((c.kids || []).map((k) => firstName(k.name)))) + " " + sur); sibChild(c, s, n, g); const x = s.log.slice().reverse().find((q) => q.k === "child" && q.y === c.year); if (x) x.t = "had a " + (g === "f" ? "daughter" : "son") + ", " + firstName(n); return x ? x.t : t; }
  delete s.fam; return t;
}
/* somebody whose years nobody has written down yet lives through them now */
function catchUp(c, s) { ready(c, s); if (s.upto || (s.log || []).length) return; s.upto = 1; const year = c.year, now = year - s.by; if (now < 13) return; settleKin(c); /* before the years are turned back, or the grandparents would be born too early */ for (let y = s.by + 11; y < year; y++) { c.year = y; sibYear(c, s, true); } c.year = year; if (s.pw < topAt(s, now, { clan: s.clan }) * 0.5 && !s.plain) s.pw = Math.round(topAt(s, now, { clan: s.clan }) * 0.6 + rr(-4, 4)); }
const TELL = ["wed", "child", "rank", "heart", "aim", "feat"], WEIGH = (k) => TELL.indexOf(k);
const callThem = (s) => (s.twin ? "Your twin " : "Your ") + (s.g === "f" ? "sister" : "brother") + " " + firstName(s.name);
onYear("brothers and sisters", (c, L) => {
  if (c.watching || c.alive === false || c.canonId === "madara" || !c.stats || typeof c.year !== "number") return; const said = [];
  own(c).forEach((s) => { catchUp(c, s); const t = sibYear(c, s, false), x = (s.log || [])[s.log.length - 1]; if (t && x && x.y === c.year && TELL.includes(x.k)) said.push({ s, t: x.t, k: x.k }); });
  /* two lines at most, a wedding or a birth before a promotion. The rest is on their pages */
  if (c.age >= 6) said.sort((a, b) => WEIGH(a.k) - WEIGH(b.k)).slice(0, 2).forEach((x) => L.push({ txt: callThem(x.s) + " " + x.t + ".", k: "g" }));
});
/* when a life is opened, so that their pages say something from the first day */
provide("sibLives", (c) => { if (!c.stats || typeof c.year !== "number") return; own(c).forEach((s) => catchUp(c, s)); });
export function lifeOf(c, s) {
  const age = sibAge(c, s); if (typeof age === "number" && age < 6) return age + (age === 1 ? " year old" : " years old"); if (s.plain || (s.rank === 0 && s.job)) return typeof age === "number" && age < 14 ? "at school" : s.job || ""; return s.st === "out" ? s.job || "no longer a shinobi" : eraOf(c).hideVillages ? ((s.rank || 1) < 2 ? "learning to fight" : rankLabel(c, Math.min(5, s.rank))) : (RANKS[Math.min(5, Math.max(1, s.rank || 1))] || "").replace(/^still /, "");
}
/* the husband or the wife of a brother or a sister, who is somebody you can look at */
export const inLawsOf = (c) => sibsOf(c).filter((s) => typeof s.wed === "string" && s.wed !== c.name).map((s) => { const q = everyPeer(c).find((p) => p.name === s.wed); return { s, n: s.wed, g: q ? q.g : partnerOf(s.name, s.g), age: q ? q.age : Math.max(18, (c.year - s.by) + (hash(s.wed) % 7) - 3) }; });
