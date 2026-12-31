/* What somebody gets ready with when a fight is about to begin (ui/readied.js draws it).
     armsOf(c, L)              you: what you carry, or else what you are best at. L: what you look like today
     armsOfHunter(vid, kind)   one of the hunter-nin of a village
     armsOfThem(p, L)          anybody else
   What comes back is { how, k, c, sign, at }: how they fight, with which weapon, the color of their chakra, and whose hand seals
     openerOf(c, o)            somebody does not wait until both sides stand there (ui/opener.js). o: { take, vid, nerve, dear }. { k: fire or genjutsu, by: -1 you, 0 to 2 one of them, of: what flies through a genjutsu, c }, or nothing
                               Only people who can do it, and never between people who like each other. Whoever is afraid does not begin */
import { natureFx } from "../combat/core.js";
import { weaponOf } from "../ui/weapons.js";
import { AURA_OF, OPENS } from "../data/hunterArms.js";
import { MOVES } from "../data/jutsu.js";

/* a weapon in the bag counts as well, by what it is called */
const NAMED = [[/tanto|dagger|knife|short/i, "tanto"], [/katana|sword|blade|saber|nodachi|ninjato/i, "katana"], [/staff|spear|pole|naginata/i, "staff"], [/cleaver|axe/i, "cleaver"], [/senbon|needle/i, "senbon"]];
/* the release that comes first decides which signs they make */
const SIGN = { Fire: "fire", Water: "water", Lightning: "bolt", Earth: "earth", Wind: "water", Wood: "wood", Yin: "shadow", Yang: "wood" };
const carried = (L) => { const w = weaponOf(L); return w.at ? { how: "blade", k: w.k, at: w.at } : null; };
export function armsOf(c, L) {
  const s = c.stats || {}, n = (c.natures || [])[0], light = { c: natureFx(n), sign: SIGN[n] || "earth" }, own = carried(L || c.look || {}); if (own) return { ...light, ...own };
  const g = String(((c.gear || {}).weapon || {}).n || ""), W = NAMED.find(([r]) => r.test(g)); if (W) return W[1] === "senbon" ? { ...light, how: "needles", k: "senbon" } : { ...light, how: "blade", k: W[1], at: W[1] === "staff" || W[1] === "cleaver" ? "back" : "hip" };
  if (c.kg === "Byakugan" || (c.eye || {}).t === "Byakugan") return { ...light, how: "palms", c: "#bfe4ff" };
  const mind = Math.max(s.nin || 0, s.gen || 0), body = Math.max(s.tai || 0, ((s.tai || 0) + (s.str || 0)) / 2); return { ...light, how: mind >= body + 6 ? "seals" : body >= mind + 6 ? "fists" : "kunai", k: "kunai" };
}
export function armsOfHunter(vid, kind, L) { const A = AURA_OF[vid] || AURA_OF.konoha, how = kind === "blade" ? "blade" : kind === "keeper" ? A.keeper || "seals" : A.tracker || "kunai", own = L && carried(L); return { how, k: how === "blade" ? (own && own.k) || "katana" : how === "needles" ? "senbon" : "kunai", at: (own && own.at) || "hip", c: A.c, sign: A.sign }; }
export function armsOfThem(p, L) { const own = carried(L || {}), n = (p || {}).nature, light = { c: natureFx(n), sign: SIGN[n] || "earth" }, i = String((p || {}).name || "").length % 3; return own ? { ...light, ...own } : { ...light, how: ["kunai", "seals", "kunai"][i], k: "kunai" }; }
const EYES = /Sharingan|Mangekyo|Rinnegan/i, knows = (c, f) => (c.jutsu || []).some(f);
export function youOpen(c) {
  const s = c.stats || {}, best = Math.max(s.nin || 0, s.gen || 0, s.tai || 0), eye = EYES.test(String(c.kg || "") + String((c.eye || {}).t || ""));
  if ((s.gen || 0) >= 45 && (s.gen >= best - 4 || (eye && s.gen >= best - 20)) && (eye || knows(c, (n) => (MOVES[n] || {}).kind === "gen"))) return { k: "genjutsu", by: -1, of: eye ? "crows" : "leaves", c: eye ? "#d0242c" : "#8a5cff" };
  if ((s.nin || 0) >= 45 && s.nin >= best - 8 && (c.natures || []).includes("Fire") && (c.clan === "Uchiha" || knows(c, (n) => /^Fire Style/.test(n)))) return { k: "fire", by: -1, c: "#ff8a3a" }; return null;
}
export function openerOf(c, o) {
  if (!o || o.dear) return null; const you = ["calm", "ready"].includes(o.nerve) ? youOpen(c) : null, they = OPENS[o.vid] || null; /* the three versions of a scene take turns: once they begin, once you do, and once nobody does */ return o.take === "a" ? they || you : o.take === "b" ? you || they : null;
}
