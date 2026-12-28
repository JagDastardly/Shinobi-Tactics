/* The Bingo Book of a village: the people it wants stopped. Every village has its own.
     bookOf(c)          [{ k, t, s, l: [entry] }]   rogue: people who left a village, and members of criminal groups. war: noteworthy people of a village you are at war with. watch: people from a village with which it is bad.
                        For somebody who has left their own village it is turned round: hunters are the ones who are looking for you
     knownOf(c)         everybody else whose name people know. They are not in the book. You can ask them for a duel
     notables(c, vid)   three or four people from a village who are known beyond it and are not from the series. They stay the same for years, grow old and are replaced
     c.strays           those of them who have left their village (world/doings.js). They are in the book of everybody
     blowOf(c, e)       what it would do between the villages if you attacked this person, or null if nobody would mind
   entry: { k: "id:..." or "p:...", id?, p?, n, title, vid, lvl, why, tier, st } */
import { cl, pick, randName, roll, rr } from "../core/helpers.js";
import { NAMED } from "../data/shinobi.js";
import { talentOf } from "../core/grown.js";
import { VILLAGES } from "../data/villages.js";
import { lvlOf } from "./calendar.js";
import { heardOf, knownNow, orgNow } from "./figures.js";
import { alive, fighting, frictionOf, levelOf, minds } from "./friction.js";
import { namedName, namedTitle } from "./kagelines.js";
import { DEFECTED, hasDefected, isHeld, namedVillage } from "./named.js";
import { vName2 } from "./incidents.js";
import { ask } from "../systems/registry.js";

const FAMED = ["held the bridge at Tetsuno for a night with four people", "has never lost a duel", "found forty mines in one day, with bare feet", "broke a siege from the inside", "is said to have crossed three borders without being seen once", "brought down a tower with one technique", "commands the border patrols and knows every path", "took the scrolls out of an archive that nobody can get into", "teaches the ones who teach the ANBU", "killed a captain of your village in the last war, and sent back the sword"], NAMES = ["the Heron", "Red Sleeve", "the Quiet Hand", "Nine Knots", "the Bell", "Long Winter", "the Tailor", "Copper Eye", "the Ferryman", "Black Lantern", "the Gatekeeper", "Salt Wind", "the Widow of the Pass", "Paper Crane"];
export function notables(c, vid) {
  const S = (c.notable = c.notable || {}); let l = (S[vid] || []).filter((p) => p.alive !== false && c.year - p.b < 58); const want = ["konoha", "suna", "kiri", "kumo", "iwa"].includes(vid) ? 4 : 2; while (l.length < want) { const g = roll(55) ? "m" : "f", n = randName(g), lvl = Math.round(52 + talentOf({ name: n }) * 22); l.push({ name: n, g, b: c.year - rr(24, 46), lvl, ep: pick(NAMES.filter((x) => !l.some((p) => p.ep === x))), did: pick(FAMED.filter((x) => !l.some((p) => p.did === x))), vid, alive: true }); } S[vid] = l; return l;
}
export const tierOf = (lvl) => (lvl >= 84 ? "S" : lvl >= 70 ? "A" : lvl >= 54 ? "B" : "C");
const LEFT = { itachi: "Killed the whole Uchiha clan except his younger brother", orochimaru: "Experimented on people from his own village", kakuzu: "Killed the elders of Takigakure", sasori: "Took the Third Kazekage and made a puppet of him", deidara: "Blew up buildings in Iwagakure for money", kisame: "Killed the lord he was serving", zabuza: "Tried to kill the Mizukage", haku: "Goes wherever Zabuza Momochi goes", hidan: "Killed his neighbors for a god of his own", obito: "Leads the Akatsuki from behind a mask" };
const named = (c, id, o) => ({ k: "id:" + id, id, n: namedName(c, id), title: namedTitle(c, id), vid: namedVillage(id), lvl: lvlOf(c, id), tier: tierOf(lvlOf(c, id)), ...o }), other = (p, o) => ({ k: "p:" + p.name, p, n: p.name, title: p.ep ? "Called “" + p.ep + "”" : null, vid: p.vid || null, lvl: p.lvl || p.pw || 40, tier: tierOf(p.lvl || p.pw || 40), ...o });
const strongest = (l) => l.sort((a, b) => b.lvl - a.lvl);
export function bookOf(c) {
  const ids = Object.keys(NAMED).filter((id) => knownNow(c, id) && !isHeld(c, id) && !(c.akatsuki && c.akatsuki.partnerId === id) && ask("isMe", c, id) !== true), org = orgNow(c), out = [], put = (k, t, s, l) => { if (l.length) out.push({ k, t, s, l }); }, used = new Set(), take = (l) => l.filter((e) => !used.has(e.n) && used.add(e.n));
  const rogues = ids.filter((id) => hasDefected(c, id) || (org && org.ids.includes(id)) || ["momoshiki", "urashiki", "isshiki"].includes(id)).map((id) => named(c, id, { st: "rogue", why: hasDefected(c, id) ? (LEFT[id] && heardOf(c, id) ? LEFT[id] + ". " : "") + (namedVillage(id) ? "Left " + vName2(namedVillage(id)) + " in " + DEFECTED[id] : "") : org && org.ids.includes(id) ? (org.n === "Akatsuki" ? "Seen in a black cloak with a red dawn on it" : "Works for " + org.n) : "Attacked people here, and does not come from this world" }));
  const mine = [].concat(((c.peers || {}).p || []), (c.formerStudents || []).filter((p) => p && p.pupil), c.rival || [], (c.foes || []), (c.strays || [])).filter((p) => p && p.alive !== false && p.st !== "held" && p.st !== "down" && p.rogue).map((p) => { const x = (p.log || []).filter((q) => q.k === "rogue").pop(); return other(p, { st: "rogue", why: p.left ? "Left " + vName2(p.vid) + " in " + p.left + ". " + (p.g === "f" ? "She " : "He ") + p.why : x ? "Has been wanted since " + x.y + (p.b ? ". You went to the Academy together" : "") : "No village will have " + (p.g === "f" ? "her" : "him") + (p.rv && !p.rv.over ? ". " + p.rv.why : "") }); });
  const war = [], watch = [], home = c.village;
  alive(c).filter((v) => v.id !== home).forEach((v) => { const at = fighting(c, home, v.id), F = frictionOf(c, home, v.id); if (!at && F.n < 45) return; const l = ids.filter((id) => namedVillage(id) === v.id && !hasDefected(c, id) && lvlOf(c, id) >= 50).map((id) => named(c, id, {})).concat(notables(c, v.id).map((p) => other(p, {}))); (at ? war : watch).push(...strongest(l).slice(0, at ? 8 : 4).map((e) => ({ ...e, st: at ? "war" : "watch", why: (e.p ? up(e.p.g === "f" ? "she " : "he ") + e.p.did + ". " : "") + (at ? "Fights for " + vName2(v.id) : "It is " + levelOf(F.n)[1].toLowerCase() + " between " + vName2(home) + " and " + vName2(v.id)) }))); });
  if (c.rogue) { const h = strongest(ids.filter((id) => namedVillage(id) === home && !hasDefected(c, id) && lvlOf(c, id) >= 50).map((id) => named(c, id, {})).concat(notables(c, home).map((p) => other(p, {})))).slice(0, 7).map((e) => ({ ...e, st: "hunter", why: "Has orders to bring you back to " + vName2(home) + (c.bounty ? ", or what is left of you" : "") })); put("hunter", "Looking for You", "These people have your page. It is easier to fight them one at a time.", take(h)); }
  put("rogue", c.rogue ? "Others Who Have Left" : "Wanted", c.rogue ? "People without a village, like you. There is a bounty on every one of them." : "Rogues and criminals. Whoever stops them does everybody a favor.", take(strongest(mine.concat(rogues))));
  if (!c.rogue) { put("war", "At War With Us", "Known fighters of the villages that we are at war with. In a war nobody asks why.", take(strongest(war))); put("watch", "To Be Watched", "They have done nothing that would allow you to attack them. If you do it anyway, their village will answer.", take(watch)); }
  return out;
}
const up = (t) => t.charAt(0).toUpperCase() + t.slice(1);
export function knownOf(c) { const in1 = new Set(bookOf(c).flatMap((s) => s.l.map((e) => e.n))); return strongest(Object.keys(NAMED).filter((id) => knownNow(c, id) && !isHeld(c, id) && ask("isMe", c, id) !== true && !hasDefected(c, id)).map((id) => named(c, id, { st: namedVillage(id) === c.village && !c.rogue ? "own" : "free", why: NAMED[id].desc })).filter((e) => !in1.has(e.n))); }
/* how: "kill", "take" or "duel" */
export function blowOf(c, e, how) {
  if (c.rogue || !e.vid || e.vid === c.village || e.st === "rogue" || e.st === "war" || !VILLAGES.some((v) => v.id === e.vid) || fighting(c, c.village, e.vid)) return null; const seat = (c.kages || {})[e.vid], kage = seat && (seat.named === e.id || seat.name === e.n), n = how === "duel" ? 5 : how === "lost" ? 9 : (how === "take" ? 15 : 19) + Math.max(0, e.lvl - 50) * 0.35 + (kage ? 45 : 0), F = frictionOf(c, c.village, e.vid);
  return { vid: e.vid, n: Math.round(n), now: levelOf(F.n)[1], then: levelOf(cl(F.n + n * minds(c, e.vid)))[1], kage: !!kage, war: F.n + n * minds(c, e.vid) >= 80 };
}
