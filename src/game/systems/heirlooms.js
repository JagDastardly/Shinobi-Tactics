/* What outlives you: one thing you owned, the last thing you said, and something unfinished.
   Chosen on the death screen (c.will), carried by whoever plays on (c.heirlooms, c.oath). */
import { levels } from "../data/house.js";
import { P, cl, pick } from "../core/helpers.js";
import { eraOf, newsItem } from "../data/shinobi.js";
import { chron } from "../world/chronicle.js";
import { addTitle, villageExists } from "../world/kagelines.js";
import { vName2 } from "../world/incidents.js";
import { atWarWith } from "../world/lands.js";
import { gradAge, ageWord } from "./gradlaw.js";
import { F } from "./arcs.js";
import { queueScene, scenes } from "./scenes.js";
import { GEAR_BONUS, onHeir, onYear } from "./registry.js";

/* v is added to gear in a fight; yr happens every year it is kept */
export const KEEPSAKES = {
  blade: { can: (c) => !!(c.gear && c.gear.weapon) || c.kills >= 3, n: (c) => F(c) + "'s " + (c.gear && c.gear.weapon ? String(c.gear.weapon.n || "blade").toLowerCase() : "short blade"), d: "Attack +6 for everybody who carries it, and more with every generation.", v: { atk: 6 } },
  band: { can: (c) => c.rank >= 2 && !c.rogue, n: (c) => F(c) + "'s headband", d: "The village remembers who wore it. Standing holds up better.", yr: (c) => { if (c.standing < 60) c.standing = cl(c.standing + 2); } },
  cut: { can: (c) => !!c.rogue, n: (c) => F(c) + "'s headband, cut through", d: "People get out of the way of it. Attack +4.", v: { atk: 4 } },
  notes: { can: (c) => c.jutsu.length >= 5, n: (c) => F(c) + "'s field notebook", d: "Half technique and half shopping lists. Intellect and Control grow while you keep it.", yr: (c) => { if (c.age < 40) { c.stats.int = cl(c.stats.int + 1); if (c.year % 2) c.stats.con = cl(c.stats.con + 1); } } },
  coat: { can: () => true, n: (c) => F(c) + "'s winter coat", d: "It has been mended by four different people. Defense +5, and you are ill less often.", v: { def: 5 }, yr: (c) => { if (c.health < 80) c.health = cl(c.health + 2); } },
  mask: { can: (c) => !!((c.hunter || c.hunter0) && ((c.hunter || c.hunter0).n || 0) >= 2), n: (c) => F(c) + "'s hunter mask", d: "Whoever has it can wear it when the hunter-nin ask. Standing in front of it one sees less in somebody's face. Composure +4.", v: { poise: 4 } },
  slate: { can: (c) => !!c.keepsSlate, n: () => "a piece of the slate of Kirigakure", d: "There is half a name on it. Whoever has it knows how the village used to treat its children, and is not easily frightened. Composure +5.", v: { poise: 5 } },
  glove: { can: (c) => !!c.keptGlove, n: () => "a glove without its pair", d: "It belonged to somebody who died in a sealing ritual. Whoever has it is more careful with seals. Control grows while you keep it.", yr: (c) => { if (c.age < 40 && c.year % 2) c.stats.con = cl(c.stats.con + 1); } },
  earrings: { can: (c) => !!c.oath3, n: (c) => F(c) + "'s earrings", d: "The children of the Nara, the Akimichi and the Yamanaka wear them until they are Chunin. Your squad gets closer to you every year.", yr: (c) => { (c.team || []).forEach((p) => { if (p && p.alive !== false && typeof p.rel === "number") p.rel = cl(p.rel + 1); }); } },
  cup: { can: (c) => (c.gone || []).some((p) => p.shop) || !!(c.spouse || c.widowed), n: (c) => "the cup " + F(c) + " always used", d: "There is a chip in the rim. Health comes back faster at home.", yr: (c) => { c.health = cl(c.health + 3); } },
};

/* a promise is kept when `done` is true for the one who inherits it */
export const OATHS = {
  seat: { can: (c) => c.rank < 6 && !c.rogue, t: () => "Take the seat I never got to", done: (c) => c.rank >= 6 },
  age: { can: (c) => !eraOf(c).hideVillages && gradAge(c) < 12, t: (c) => "Stop them sending children out at " + ageWord(gradAge(c)), done: (c, o) => !eraOf(c).hideVillages && villageExists(c, o.vid) && gradAge(c, o.vid) >= 12 },
  peace: { can: (c) => !!c.war || atWarWith(c, c.village).length > 0, t: () => "See this war finished", done: (c, o) => !c.war && !atWarWith(c, o.vid).length },
  name: { can: (c) => c.rogue || c.infamy >= 30, t: () => "Make the name mean something good again", done: (c) => !c.rogue && c.standing >= 85 && c.infamy < 20 },
  house: { can: () => true, t: () => "Fill the house. It was too quiet", done: (c) => (c.kids || []).filter((k) => !k.dead).length >= 3 },
  clan: { can: (c) => !c.myClan && c.clan === "Civilian-born", t: () => "Give us a name. A clan, with a gate, and somebody to open it", done: (c) => !!c.myClan, at: (c) => levels(c) + " of 3 works done on the land." },
  hall: { can: (c) => !!c.house && levels(c) < 24, t: () => "Finish what I started building", done: (c, o) => levels(c) >= Math.min(27, (o.lv || 0) + 3), at: (c, o) => Math.max(0, levels(c) - (o.lv || 0)) + " of 3 works done since." },
  blood: { can: (c) => !!c.myClan, t: () => "Take the blood one step further than I could", done: (c, o) => !!c.grewBlood, at: () => "The blood has not moved yet." },
  amends: { can: (c) => (c.clanRel || []).some((r) => r.kind === "feud" && [r.a, r.b].includes(c.clan)), t: (c) => { const r = c.clanRel.find((q) => q.kind === "feud" && [q.a, q.b].includes(c.clan)); return "End it with the " + (r.a === c.clan ? r.b : r.a); }, done: (c, o) => !(c.clanRel || []).some((r) => r.kind === "feud" && [r.a, r.b].includes(c.clan) && o.t.endsWith(r.a === c.clan ? r.b : r.a)) },
  old: { can: (c) => c.age < 55, t: () => "Grow old. One of us should", done: (c) => c.age >= 60, at: (c) => "You are " + c.age + "." },
  master: { can: (c) => c.jutsu.length >= 5, t: () => "Learn everything I wrote down, and then go past it", done: (c, o) => c.jutsu.length >= Math.min(40, (o.n || 10) + 5) },
};

/* what somebody like this might have said. Plain things, about the people and the life that were really there */
export function wordsFor(c) {
  const kids = (c.kids || []).filter((k) => !k.dead && !k.relative), far = kids.find((k) => k.estranged), kid = kids.filter((k) => !k.estranged).sort((a, b) => (b.trained || 0) - (a.trained || 0))[0], him = (p) => ((p.gender || p.g) === "f" ? "her" : (p.gender || p.g) === "m" ? "him" : "them"), out = [], lost = (c.marks || []).find((m) => m.k === "lost" && m.rel === "mate");
  if (far) out.push("Tell " + F(far) + " that I should have come to see " + him(far) + ".");
  if (kid) out.push("Tell " + F(kid) + " that I was proud of " + him(kid) + ". I did not say it often enough.");
  if (c.spouse && !c.spouse.dead) out.push("The money is in the tea tin, " + F(c.spouse) + "."); else if (c.widowed && c.widowed.name) out.push("Bury me next to " + F(c.widowed) + ".");
  if (c.rogue) out.push("I would leave again. This time I would say goodbye first.");
  if (c.rank >= 6 && !c.rogue) out.push("Tell the next one to ask somebody who was there before believing a report.");
  if (lost) out.push("Put a flower on " + F({ name: lost.n }) + "'s grave for me. It was my turn this year.");
  if (c.kills >= 10) out.push("I wrote down the names of the people I killed. The list is in my desk.");
  if (c.child && c.child.kind === "kind") out.push("Help people when you can. It never cost me much.");
  out.push("It was a good life.", "I would have liked a few more years.", "Look after each other.");
  return out.slice(0, 5);
}
export const keepsakesFor = (c) => Object.keys(KEEPSAKES).filter((k) => KEEPSAKES[k].can(c));
export const oathsFor = (c) => Object.keys(OATHS).filter((k) => OATHS[k].can(c)).slice(0, 8);
/* a life that ended without choosing still leaves something */
export function willOf(c) { const w = c.will || {}; const ks = keepsakesFor(c); return { keep: ks.includes(w.keep) ? w.keep : ks[0], words: (w.words || wordsFor(c)[0]).slice(0, 180), oath: w.oath === undefined ? oathsFor(c)[0] || null : w.oath }; }

onHeir("the will", (old, nc) => {
  const w = willOf(old);
  const kept = (old.heirlooms || []).map((h) => ({ ...h, gens: (h.gens || 1) + 1 }));
  const K = KEEPSAKES[w.keep];
  if (K) kept.push({ k: w.keep, n: K.n(old), from: old.name, y: old.year, gens: 1 });
  nc.heirlooms = kept.slice(-5); /* the mask of a hunter-nin (systems/hunters.js) */ { const H = old.hunter || old.hunter0; nc.maskTo = undefined; nc.hunter = null; nc.hunter0 = null; nc.brought = 0; nc.hunterNo = undefined; nc.hunterTry = undefined; if (H && (w.keep === "mask" || old.maskTo === nc.name)) nc.heirMask = { from: F(old), vid: H.vid, mk: H.own || H.mk || null, n: H.n }; else if (old.heirMask) nc.heirMask = old.heirMask; }
  nc.letter = { from: old.name, t: w.words, y: old.year, open: false };
  if (w.oath && OATHS[w.oath]) nc.oath = { k: w.oath, t: OATHS[w.oath].t(old), from: old.name, vid: old.village, n: old.jutsu.length, lv: levels(old), y: old.year };
  chron(nc, { y: old.year, cat: "people", line: old.name, txt: "The last thing " + old.name + " said was: “" + w.words + "”" });
});
onHeir("the law", (old, nc) => { nc.gradLaw = old.gradLaw ? JSON.parse(JSON.stringify(old.gradLaw)) : undefined; nc.child = { t: {}, seen: [], over: old.year }; });

export function heirloomGear(c, stat) { return (c.heirlooms || []).reduce((a, h) => { const K = KEEPSAKES[h.k]; const v = K && K.v && K.v[stat]; return a + (v ? v + Math.min(6, ((h.gens || 1) - 1) * 2) : 0); }, 0); }
GEAR_BONUS.push(heirloomGear);

scenes({
  "heir:letter": {
    who: false, head: "WHAT YOU WERE LEFT", t: "The envelope",
    d: (c) => "It was in the lining of " + (((c.heirlooms || [])[c.heirlooms.length - 1] || {}).n || "an old coat") + ". It has your name on it, in " + c.letter.from + "'s handwriting. It is a letter for you.",
    a: (c) => [
      { t: "Open it now", e: (c2, L) => { c2.letter.open = c2.year; c2.health = cl(c2.health + 6); P(L, "“" + c2.letter.t + "”", "e"); P(L, "You read the letter four times, and folded it up again.", "n"); } },
      { t: "Keep it for a day when you need it", s: "It will open itself, on the worst one.", e: (c2, L) => { c2.letter.sealed = true; P(L, "You put the letter back into the coat without opening it.", "n"); } },
    ],
  },
});

onYear("what you were left", (c, L) => {
  if (c.watching) return;
  (c.heirlooms || []).forEach((h) => { const K = KEEPSAKES[h.k]; if (K && K.yr) K.yr(c); });
  const l = c.letter;
  if (l && !l.open && !l.sealed && c.heirlooms && c.heirlooms.length) queueScene(c, "heir:letter", {});
  if (l && !l.open && l.sealed && c.health <= 32) { l.open = c.year; c.health = cl(c.health + 30); P(L, "It was the worst day of your life so far, and you opened the letter. “" + l.t + "” It helped you to go on.", "e"); chron(c, { cat: "people", line: c.name, txt: c.name + " opens a letter " + (c.year - l.y) + " years old, and gets up." }); }
  const o = c.oath;
  if (o && !o.kept && OATHS[o.k] && c.year - o.y >= 2 && OATHS[o.k].done(c, o)) {
    o.kept = c.year; c.standing = cl(c.standing + 10); c.health = cl(c.health + 10); addTitle(c, "Kept the Promise");
    chron(c, { cat: "people", line: c.name, big: true, txt: c.name + " keeps a promise made to " + o.from + ": “" + o.t + ".”" });
    newsItem(c, "In " + (villageExists(c, c.village) ? vName2(c.village) : "the old country") + ", people have seen " + c.name + " at a grave this week, telling somebody that a promise has been kept.", "THE VILLAGES");
    P(L, "“" + o.t + ",” " + o.from + " had made you promise. You have kept that promise, and went to the grave to say so. " + pick(["Somebody else had left an orange there.", "Somebody had swept it.", "You stayed there until the evening."]), "e");
  }
});
