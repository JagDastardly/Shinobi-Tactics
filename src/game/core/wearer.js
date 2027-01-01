/* Everything that core/outfits.js has to know about somebody to dress them: you, somebody you know, and somebody on the field.
     whoMe(c)          you
     whoIs(c, p, a)    p, at the age a
     whoFights(u)      a unit of a fight that is nobody you know
     clad(c)           what others see first when you come in: "dark" (the clothes of a missing-nin), "vest" (the vest of your rank) or "own" */
import { likeOf } from "./where.js";
import { artNow, yearNow } from "./home.js";
import { suit, temperOf, traitsOf, wayOf } from "./outfits.js";
import { hash } from "./accessories.js";
import { sandOf } from "../data/accessories.js";
import { CLANS } from "../data/villages.js";
import { dice } from "../data/looks.js";
import { RELEASE } from "../data/kaguya.js";

/* a village that somebody has founded has the customs of another one, and colors of its own */
const placed = (c, vid) => (vid === c.village && c.founded && !c.rogue ? { vid: "own", like: likeOf(c, vid), own: c.founded.name + (c.founded.sign || "") } : { vid, like: likeOf(c, vid) });
const fear = (n) => (n >= 68 ? 2 : n >= 42 ? 1 : 0);
/* how far somebody has come, if nobody has written it down: what most people of that rank can do */
const USUAL = [8, 12, 24, 44, 64, 74, 86], far = (p, rank) => p.lvl || p.pw || USUAL[Math.max(0, Math.min(6, rank || 0))];
const houseOf = (p) => { if (p.clan) return p.clan; const w = String(p.name || "").split(" "), n = w[w.length - 1]; return CLANS.some((x) => x.n === n) ? n : null; };
/* what the sand of somebody else is made of. Most of it comes from the desert */
const sands = (p, clan, lvl) => (lvl >= 26 && (clan === "Sabaku" || p.kg === "Magnet Release" || p.nature === "Magnet Release") ? [1, 1, 1, "iron", "gold"][hash("sand:" + p.name) % 5] : null);
/* was somebody of the Kaguya born with the release? If nobody has written it down, it is the same throw as in core/kin.js, where their children come from */
const boneIn = (p, clan) => (clan !== "Kaguya" || artNow() < 6 ? undefined : p.kg !== undefined ? p.kg : dice("blood:" + p.name).p(78) ? RELEASE : null);
export const whoMe = (c) => ({ mine: 1, kg: c.kg, name: c.name, ...placed(c, c.village), rank: c.rank || 0, rogue: !!c.rogue && !c.founded, temper: temperOf(c), traits: traitsOf(c), year: c.year, fear: c.infamy >= 60 ? 2 : c.infamy >= 28 ? 1 : 0, seat: !!c.daimyoSeat, clan: c.clan, stats: c.stats || {}, homes: [c.village, c.homeland, likeOf(c, c.village)], sand: sandOf(c) });
/* whoever is close to you takes a mask off when you are together: your family, and people who like you very much */
const kin = (c, p) => p === c.spouse || p === c.sibling || (c.kids || []).includes(p) || (c.sibs || []).includes(p) || Object.values(c.parents || {}).includes(p) || (p.rel || 0) >= 72;
/* a Kage has a robe, and nobody above sixty-eight goes on missions. light: nothing large, and nothing on the leg */
export const whoIs = (c, p, a) => {
  const rank = typeof p.rank === "number" ? p.rank : p === c.sensei ? 4 : 0, at = placed(c, p.vid || p.fromVid || c.village), clan = houseOf(p), lvl = far(p, rank), kid = typeof a === "number" && a < 12;
  return { name: p.name, ...at, rank, rogue: !!p.rogue || p.st === "rogue", temper: p.temper || (p.mind || {}).temper, traits: (Array.isArray(p.traits) ? p.traits : []).map((t) => t.id || t), year: c.year, fear: fear(p.lvl || p.pw || 0), seat: rank === 6 || !!p.plain || (typeof a === "number" && (a < 12 || a > 68)),
    clan, lvl, spec: p.spec, homes: [p.vid || p.fromVid || c.village, p.fromVid, at.like], plain: !!p.plain || kid || p.path === "civilian", kg: boneIn(p, clan), light: rank === 6 || (typeof a === "number" && a > 68), near: kin(c, p), sand: kid ? null : sands(p, clan, lvl) };
};
const FIELD = ["bandit", "thug", "samurai", "classmate", "genin", "me"], STYLE = { caster: "nin", illusionist: "gen", brawler: "tai", duelist: "ken", tactician: "sen", trickster: "sen", guardian: "fuin" };
export const whoFights = (u, civil) => { const plain = civil || FIELD.includes(u.look), clan = houseOf(u), lvl = u.lvl || 0; return { name: u.name || "", vid: u.band, like: u.band, rank: plain ? 0 : lvl >= 58 ? 4 : lvl >= 30 ? 3 : 2, rogue: !!u.cut && !plain, temper: u.temper, traits: [], year: yearNow() || 996, fear: fear(lvl), clan, lvl, kg: boneIn(u, clan), spec: STYLE[u.style], homes: [u.band], plain, sand: plain ? null : sands(u, clan, lvl) }; };
/* The Akatsuki are dark enough. Whoever wears the clothes of a group is seen as one of them */
export function clad(c) { if (c.akatsuki && c.akatsuki.wear) return "dark"; const w = whoMe(c), l = c.look || {}; if (w.rogue) return wayOf(l) || (l.ruff && l.ruff !== "none") || (l.pad && l.pad !== "none") ? "dark" : "own"; return (suit({ ...l, eyes: l.eyes || "open" }, w) || {}).vest ? "vest" : "own"; }
