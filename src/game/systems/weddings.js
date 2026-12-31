/* Weddings: your own, and those to which you are invited. A country has its own place for them (data/regions.js, RITE), and core/where.js says in which country it is
     c.wedY   the last year in which an invitation from another country came
   Your own is asked for wherever the game marries you: provide "wedding" */
import { P, cl, money, randName, roll } from "../core/helpers.js";
import { partnerOf } from "../core/drawn.js";
import { andList, firstName } from "../core/text.js";
import { base, exists, homeOf, likeOf } from "../core/where.js";
import { RITE } from "../data/regions.js";
import { isWoman } from "../data/looks.js";
import { atWarWith } from "../world/lands.js";
import { remember } from "../world/memory.js";
import { VILLAGES } from "../data/villages.js";
import { vName2 } from "../world/incidents.js";
import { bond, them, they } from "./arcs.js";
import { mineOf } from "./ownOrg.js";
import { nearTo } from "./feelings.js";
import { jot } from "./peers.js";
import { onYear, provide } from "./registry.js";
import { odds, oddsWord, personOf, queueScene, scenes, tryOdds } from "./scenes.js";

const F = (p) => firstName(p.name), up = (t) => t.charAt(0).toUpperCase() + t.slice(1), live = (p) => !!p && p.alive !== false && !p.dead;
export const riteOf = (c, host) => RITE[likeOf(c, host)] || RITE.konoha;
const landOf = (v) => (VILLAGES.find((q) => q.id === v) || {}).land || "this country";
const mates = (c) => (c.team || []).filter(live), parents = (c) => ["m", "f"].map((k) => (c.parents || {})[k]).filter(live), missing = (c) => [(c.parents || {}).m, (c.parents || {}).f, c.sensei, c.sibling].concat(c.team || [], c.gone || []).find((p) => p && p.name && !live(p) && (p.st || "") !== "rogue");
const closer = (c, n) => { if (c.spouse) c.spouse.rel = cl((c.spouse.rel || 50) + n); };
/* who sits in the first row, in words */
const first = (c) => { const l = parents(c).map((p) => (p === c.parents.m ? "your mother" : "your father")).concat(mates(c).slice(0, 2).map((t) => t.name)); return c.rogue ? (mineOf(c) ? "Everybody from " + mineOf(c).n + " is standing around you, and one of them is crying already." : "Nobody has been invited. The monk has promised to forget your names.") : l.length ? up(andList(l)) + (l.length === 1 ? " sits" : " sit") + " in the first row." : "The neighbors fill the first row."; };
scenes({
  "wed:own": { once: true, head: "YOUR WEDDING", ok: (c, s) => !!c.spouse && c.spouse.name === s.name && live(c.spouse), t: (c, s, p) => "You are marrying " + p.name,
    d: (c, s, p) => { const h = base(c); return (c.rogue ? "There is a small shrine beside the road in the " + landOf(h) + ". You and " + F(p) + " are getting married there" : "The wedding is " + riteOf(c, h)[0] + ", as it is done in " + (c.founded ? c.founded.name : "the " + landOf(h))) + ". " + first(c); },
    a: (c, s, p) => { const M = missing(c); return [
      { t: "Say your vows aloud", s: oddsWord(odds(c, "int", 40, 12)) + ".", lean: { trust: 1 }, e: (c2, L) => { const w = tryOdds(odds(c2, "int", 40, 12)); closer(c2, w ? 12 : 8); c2.health = cl(c2.health + 4); P(L, !w ? "You forgot the second half of your vows. " + F(p) + " said it for you, and squeezed your hand." : c2.rogue ? "You promised " + F(p) + " to come back every time, however long it takes. " + F(p) + " promised you the same." : "You promised " + F(p) + " to come home from every mission, and everybody heard it. " + F(p) + " will not forget a word of it.", "g"); } },
      { t: c.rogue ? "Stay until the candles are out" : "Dance with everybody", s: c.rogue ? "It is quiet here, and nobody is looking for you tonight." : "Your squad will remember it.", lean: { kind: 0.6 }, e: (c2, L) => { closer(c2, 6); mates(c2).forEach((t) => bond(t, 6)); c2.health = cl(c2.health + 6); P(L, c2.rogue ? "You and " + F(p) + " sat on the steps until the candles had burned down. For one night, nobody was hunting you." : "You danced with every guest, and with the cook twice. Your squad has not laughed like that in years.", "g"); } },
      { t: "Leave early with " + them(p), s: "Just the two of you.", e: (c2, L) => { closer(c2, 15); P(L, c2.rogue ? "You and " + F(p) + " did not wait until the candles had burned down. You walked the whole night, and slept in a hay barn until noon." : "You and " + F(p) + " slipped away before midnight and walked home along the wall. The guests noticed it an hour later.", "g"); } },
      M && !c.rogue && { t: "Drink to " + (M === (c.parents || {}).m ? "your mother" : M === (c.parents || {}).f ? "your father" : F(M)), s: up(they(M)) + " did not live to see this.", lean: { trust: 0.6 }, e: (c2, L) => { closer(c2, 9); mates(c2).forEach((t) => bond(t, 4)); remember(c2, p.name, "You left a chair free for " + F(M) + " at our wedding", 5); P(L, "You left one chair free, and drank to " + (M === (c2.parents || {}).m ? "your mother" : M === (c2.parents || {}).f ? "your father" : F(M)) + ". Everybody stood up with you.", "e"); } },
    ].filter(Boolean); } },
  "wed:away": { once: true, head: "AN INVITATION", ok: (c, s) => live(personOf(c, s.name)), t: (c, s, p) => p.name + " is getting married in " + vName2(s.vid),
    d: (c, s, p) => up(they(p)) + " is marrying " + p.wed + " " + riteOf(c, s.vid)[0] + ". " + (atWarWith(c, s.vid) ? "Your villages are at war. The letter came without a stamp, and it says that nobody will ask for your name." : "It is " + (s.vid === "yuki" || s.vid === "iron" ? "two weeks" : "six days") + " on the road, and " + F(p) + " has kept a seat for you."),
    a: (c, s, p) => { const war = atWarWith(c, s.vid), o = odds(c, "spd", 46, 12); return [
      { felt: { b: "me away,p sad,w content,man content,oldw content" }, t: war ? "Go there without your headband" : "Travel there", s: war ? oddsWord(o) + " that nobody recognizes you." : "You are away for two weeks.", lean: { bold: war ? 1 : 0.2, trust: 0.6 }, e: (c2, L, s2) => { s2.end = "went"; if (!war || tryOdds(o)) { bond(p, 16); c2.health = cl(c2.health + 4); remember(c2, p.name, "You came all the way to my wedding", 7); P(L, "You were a guest at the wedding of " + F(p) + " in " + vName2(s.vid) + ". " + (war ? "You ate at one table with people you may have to fight in the spring. Nobody said it aloud." : "You did not know half of the songs, and were asked to dance to all of them.") , "g"); } else { bond(p, 6); c2.health = cl(c2.health - 14); P(L, "A guard at the gate of " + vName2(s.vid) + " recognized you. You got away over the roofs with a cut on your arm, and never saw the wedding. " + F(p) + " has heard that you tried.", "b"); } } },
      { felt: "me away,p glad,w glad", t: "Send a present", s: money(20000), can: (c2) => c2.ryo >= 20000, e: (c2, L) => { c2.ryo -= 20000; bond(p, 7); P(L, "You sent a set of lacquered cups to " + vName2(s.vid) + ". " + F(p) + " wrote back that only one of them broke on the way.", "g"); } },
      { felt: "me away,p sad,w content", t: "Stay at home", e: (c2, L) => { bond(p, -5); P(L, "You did not answer the letter. " + F(p) + " married without you, and there was an empty seat at the second table.", "n"); } },
    ]; } },
});
provide("wedding", (c) => { if (!c.watching && c.spouse) queueScene(c, "wed:own", { name: c.spouse.name }); });
/* somebody you know in another country */
onYear("weddings far away", (c) => {
  if (c.watching || c.rogue || c.jail || c.age < 16 || c.rank < 2 || (c.scenes || []).length || (c.wedY && c.year - c.wedY < 6) || !roll(30)) return;
  const l = [].concat(c.foes || [], (c.peers || {}).p || [], Object.values((c.web || {}).p || {}), c.strays || []).filter((p, i, a) => live(p) && p.name && a.indexOf(p) === i && !p.id && !p.wed && !p.rogue && !p.st && typeof p.rel === "number" && nearTo(c, p) >= 0.5 && homeOf(c, p) !== base(c) && exists(c, p.vid) && (typeof p.b === "number" ? c.year - p.b : p.age || 0) >= 20 && (typeof p.b === "number" ? c.year - p.b : p.age || 0) < 45), p = l[0]; if (!p) return;
  if (queueScene(c, "wed:away", { name: p.name, vid: p.vid })) { p.wed = randName(partnerOf(p.name, p.g || p.gender || (isWoman(p.name) ? "f" : "m"))); jot(c, p, "married " + p.wed, "wed"); c.wedY = c.year; }
});
