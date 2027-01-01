/* Uzumaki: up to three seals, each with one thing in it.
     c.keep.slots   [{ k: "wound", v: how bad, y } | { k: "chakra", y } | { k: "letter", y, at: the age at which it opens, t }]
     c.keep.first   the first seal, drawn at eight: { y, ok } */
import { sealInto } from "../../world/hosts.js";
import { P, cl, roll } from "../../core/helpers.js";
import { chron } from "../../world/chronicle.js";
import { line, lines } from "../lines.js";
import { sealArts } from "../sealing.js";
import { queueScene } from "../scenes.js";
import { BEASTS, tailed } from "../../data/villages.js";
import { begin, keepMove, keeper, clanScenes } from "../keep.js";
import { F } from "./folks.js";

export const room = (c) => Math.min(3, 1 + (sealArts(c).length >= 2 ? 1 : 0) + ((c.stats.con || 0) >= 60 ? 1 : 0));
const slots = (c) => c.keep.slots || []; const has = (c, k) => slots(c).some((s) => s.k === k); const drop = (c, k) => { const i = slots(c).findIndex((s) => s.k === k); return i >= 0 ? c.keep.slots.splice(i, 1)[0] : null; };
const NAMES = { wound: "A wound", chakra: "Chakra", letter: "A letter for your heir" };
const LETTERS = ["Do not try to be like me. I did not like it much either.", "Whoever asks you to carry one of the nine will be very kind about it. Ask what happened to the last one.", "Go home sometimes, even if there is nobody there.", "You are allowed to be bad at this for ten years. I was.", "If they tell you that I was never afraid, do not believe them."];
const kidOf = (c) => (c.kids || []).filter((k) => !k.dead && !k.host && k.age >= 4 && k.age <= 13)[0] || null;

keeper("seals", {
  from: 8, scene: "keep:seal1",
  n: "Your seals", one: (c) => "You can seal something away and take it back later: a wound, chakra, or a letter for your heir. You can hold " + (c.keep ? room(c) : 1) + (c.keep && room(c) > 1 ? " seals" : " seal") + " at once.",
  need: (c) => (slots(c).length < room(c) ? "You have a free seal. Put something into it." : "All of your seals are in use."),
  make: () => ({ slots: [] }), late(c, L) { P(L, "Your grandmother taught you to put things into a seal when you were eight, as she does with every child of the Uzumaki. What you keep in yours is on the clan page.", "e"); },
  level: (c) => Math.min(5, sealArts(c).length * 0.7 + (c.stats.con || 0) / 40),
  show: (c) => [["Seals", slots(c).length + " of " + room(c) + " in use"], ...slots(c).map((s) => [NAMES[s.k], s.k === "wound" ? "Sealed in " + s.y + ". It comes back by " + (s.y + 3) + " at the latest" : s.k === "letter" ? "Opens when your heir is " + s.at : "Sealed in " + s.y + ". Yours in a fight, whenever you want it"]), room(c) < 3 ? ["For another seal", sealArts(c).length < 2 ? "Learn two sealing techniques" : "Control at B"] : null].filter(Boolean),
  acts(c) {
    const full = slots(c).length >= room(c) ? "All of your seals are in use" : null; const wound = slots(c).find((s) => s.k === "wound");
    return [
      { id: "put", n: "Seal something away", d: "It gives you time. It does not heal anything.", cost: "own", main: true, no: full, pick: [{ k: "wound", n: "A wound", d: "+40 health now. Within three years it comes back, and it is worse", no: has(c, "wound") || c.health > 80 }, { k: "chakra", n: "Chakra", d: "Open it in a fight and get almost half of your chakra back, once", no: has(c, "chakra") }, { k: "letter", n: "A letter for your heir", d: "It opens when they are sixteen, and helps them on that day", no: has(c, "letter") || c.age < 25 }].filter((q) => !q.no), go(c2, L, x) {
        if (x === "wound") { c2.health = cl(c2.health + 40); c2.keep.slots.push({ k: "wound", v: 55, y: c2.year }); P(L, "You sealed a wound away instead of letting it heal. You feel well, but it will come back within three years, and it will be worse than it was.", "g"); }
        if (x === "chakra") { c2.keep.slots.push({ k: "chakra", y: c2.year }); P(L, "You put a little of your chakra into a seal every evening for a month. You can open it in a fight.", "g"); }
        if (x === "letter") { c2.keep.slots.push({ k: "letter", y: c2.year, at: 16, t: LETTERS[(c2.year + c2.name.length) % LETTERS.length], from: c2.name }); P(L, "You wrote a letter and sealed it. It will open by itself on the day your heir turns sixteen.", "e"); } } },
      wound ? { id: "open", n: "Let the wound return", d: "It costs you 30 health. If you wait until it opens by itself it costs 55.", go(c2, L) { drop(c2, "wound"); c2.health = cl(c2.health - 30, 5); P(L, "You went to the hospital, lay down, and opened the seal there. The wound came back, and a medic was already waiting for it. −30 health.", "n"); } } : null,
      has(c, "letter") ? { id: "burn", n: "Open the letter again", d: "You have changed your mind about what it should say.", go(c2, L) { drop(c2, "letter"); P(L, "You opened the seal and burned the letter that you had written for your heir.", "n"); } } : null,
    ];
  },
  moves: (c) => (has(c, "chakra") ? [{ name: "Open the Seal" }] : []),
  used(c, L, u) { if (u["Open the Seal"] && has(c, "chakra")) { drop(c, "chakra"); P(L, "You opened the seal with your chakra in it during the fight. It is empty now.", "n"); } },
  year(c, L) {
    const w = slots(c).find((s) => s.k === "wound"); if (w && roll([0, 20, 45, 100][Math.min(3, c.year - w.y)])) { drop(c, "wound"); c.health = cl(c.health - w.v, 5); P(L, "The seal on your wound opened by itself in the middle of the night. Somebody had to carry you to the hospital. −" + w.v + " health.", "b"); }
    if (c.keep.first && c.keep.first.y + 1 === c.year && !c.keep.first.told) { c.keep.first.told = 1; if (roll(c.keep.first.odds)) { c.stats.con = cl(c.stats.con + 4); P(L, "The first seal that you ever drew has held for a year. Your grandmother opened it, and the snowball inside was still cold.", "e"); } else { c.stats.con = cl(c.stats.con + 1); P(L, "The first seal that you ever drew opened by itself in the summer, and there was water all over the floor. Your grandmother laughed until she had to sit down, and gave you a new brush.", "n"); } }
    if (!c.keep.asked && kidOf(c) && !c.rogue && c.age >= 24 && roll(22)) { c.keep.asked = c.year; const b = BEASTS[(c.year * 7) % BEASTS.length]; queueScene(c, "keep:vessel", { kid: kidOf(c).name, b: b.id, tails: b.tails }); }
    if (roll(14)) P(L, line(c, "seals:day", {}), "n");
  },
  heir(old) { const l = slots(old).filter((s) => s.k === "letter"); return { slots: [], mail: l[0] ? { ...l[0] } : null, asked: null }; },
});
keepMove("Open the Seal", { kind: "buff", eff: "ckback" }, "You put this chakra away on a quiet evening, for a day like this one.", { once: 1 });

clanScenes("seals", {
  "keep:seal1": { who: false, head: "AT HOME", t: "Your first seal", d: "Every child of the Uzumaki draws a first seal at eight. Yours has to hold for one year. Your grandmother has given you a brush, a sheet of paper and a snowball to put into it.",
    a: (c) => { const o = Math.round(cl(30 + (c.stats.con || 0) * 1.1, 25, 85)); return [
      { t: "Draw it slowly, exactly as she showed you", s: o + "% that it holds for a year", e: (c2, L) => { begin(c2, L, { first: { y: c2.year, odds: o } }); P(L, "You drew the seal slowly, and it took the whole afternoon. The snowball is inside it now, on a shelf in the kitchen. In a year you will know whether it has held.", "g"); } },
      { t: "Change one line, because it looks better", s: Math.max(10, o - 25) + "% that it holds. Intellect goes up a little.", e: (c2, L) => { begin(c2, L, { first: { y: c2.year, odds: Math.max(10, o - 25) } }); c2.stats.int = cl(c2.stats.int + 3); P(L, "You changed one line in the seal. Your grandmother looked at it for a long time, and said that you will find out in a year whether you are clever or only sure of yourself.", "g"); } },
    ]; } },
  "keep:vessel": { who: false, head: "A VISIT FROM THE COUNCIL", t: (c, s) => "They want " + F(s.kid) + " to carry the " + tailed(s.tails) + "", d: (c, s) => "The host of the " + tailed(s.tails) + " is dying. Nobody holds a tailed beast as well as an Uzumaki, and two members of the council are sitting in your kitchen to ask whether your child " + F(s.kid) + " could be the next one. They have brought cake.",
    a: (c, s) => { const k = (c.kids || []).find((q) => q.name === s.kid), o = Math.round(cl(48 + ((k && k.pw) || 10) * 0.35 + (c.stats.con || 0) * 0.12, 40, 78)); return [
      { t: "Say no", s: "Standing −8. They will ask somebody else.", e: (c2, L) => { c2.standing = cl(c2.standing - 8); c2.refusedVessel = { y: c2.year, tails: s.tails }; if (k) { const q = c2.kids.find((z) => z.name === s.kid); if (q) q.bond = cl((q.bond || 50) + 8); } P(L, "You told the council that " + F(s.kid) + " is not going to carry a tailed beast. They took the cake with them again. They have asked a family with less to lose.", "e"); } },
      { t: "Offer to do it yourself", s: c.beast ? "You already carry one." : "They will say no: you are too old for it. They will respect it.", can: !c.beast, e: (c2, L) => { c2.standing = cl(c2.standing + 5); P(L, "You offered to carry it yourself. They told you that it has to be a child, because a grown body cannot get used to it anymore. They left without asking again, and one of them was ashamed.", "n"); } },
      { t: "Say yes", s: o + "% that " + F(s.kid) + " survives the sealing. Standing +15.", e: (c2, L) => { const q = (c2.kids || []).find((z) => z.name === s.kid); if (!q) { P(L, "The council found somebody else in the meantime.", "n"); return; } c2.standing = cl(c2.standing + 15); if (roll(o)) { q.host = { id: s.b, y: c2.year, hold: 70, forced: 0, young: 1 }; q.bond = cl((q.bond || 50) - 15); if (c2.world) sealInto(c2, s.b, { name: q.name, g: q.gender || q.g, age: q.age || 0 }, c2.village, { byYou: true }); chron(c2, { cat: "legend", big: true, line: c2.name, txt: q.name + ", child of " + c2.name + ", becomes the host of the " + tailed(s.tails) + "." }); P(L, F(s.kid) + " survived the sealing, and carries the " + tailed(s.tails) + " now. The other children at the Academy have been told to keep away from " + (q.gender === "f" ? "her" : "him") + ", and nobody will say who told them to.", "b"); } else { q.dead = true; q.alive = false; q.diedAt = q.age; q.diedY = c2.year; c2.health = cl(c2.health - 20, 5); chron(c2, { cat: "people", big: true, line: c2.name, txt: q.name + " dies at " + q.age + " in the sealing of the " + tailed(s.tails) + "." }); P(L, F(s.kid) + " died during the sealing. The council sent you a letter to thank your family.", "b"); } } },
    ]; } },
});
lines("seals:day", [
  ["tea", null, () => "You found a cup of tea that you had sealed away as a child. It was still hot."],
  ["brush", ({ c }) => (c.stats.con || 0) >= 50, () => "Somebody from the Kage's office asked you to look at an old seal under the archive. You repaired one line, and they wrote down which one."],
  ["hair", ({ c }) => (c.look || {}).hair === "red" || roll(30), () => "A man at the harbor stopped you because of your red hair. His mother had been from the village of whirlpools, and he had never met another one."],
  ["kid", ({ c }) => (c.kids || []).some((k) => !k.dead && k.age >= 5 && k.age < 10), () => "Your child sealed your sandals away and could not remember where. You went to work barefoot."],
], ["You practiced your seals this year, and none of them opened by itself."]);
