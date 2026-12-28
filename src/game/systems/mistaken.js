/* Now and then a stranger takes a man for a woman, or a woman for a man. It can only happen to somebody who really looks like it: about four people in a thousand do
   (isRare in data/forms.js), and you do if you have chosen it. It is a small, kind scene that comes up once, and nobody makes more of it than that */
import { P, cl } from "../core/helpers.js";
import { isRare, usualIn } from "../data/forms.js";
import { lookFor } from "../data/looks.js";
import { note } from "../core/facts.js";
import { bond } from "./arcs.js";
import { everyPeer, living } from "./peers.js";
import { moments } from "./moments.js";
import { firstName } from "../core/text.js";

const F = (n) => firstName(n || ""), sex = (p) => ((p.gender || p.g) === "f" ? "f" : "m"), W = { f: { he: "she", him: "her", his: "her", what: "a woman", took: "young man", other: "a man", bath: "the men's bath" }, m: { he: "he", him: "him", his: "his", what: "a man", took: "young lady", other: "a woman", bath: "the women's bath" } };
/* does the player look like the other gender? The lines of the body say so, or most of what is worn and how the hair is cut */
export function looksLike(c) {
  if ((c.art || 0) < 3 || (c.age || 0) < 13) return false; const l = lookFor(c), g = c.gender === "f" ? "f" : "m", o = usualIn(3)[g === "f" ? "m" : "f"]; if (l.fin && l.fin !== g) return true;
  return ["hairF", "hairB", "top", "legs", "hat", "ears", "eyes"].filter((k) => (o[k] || []).includes(l[k])).length >= 4;
}
const known = (c) => (c.team || []).concat(everyPeer(c), c.sensei || [], c.spouse || []).filter((p, i, a) => living(p) && p.name && a.indexOf(p) === i && !(p.age && p.age < 13));
moments({
  taken: { head: "AT THE TEA HOUSE", n: 2, again: 200, w: (c) => { if ((c.art || 0) < 3 || c.age < 12) return null; const p = known(c).find((q) => isRare(q.name, 3)); return p ? { n: p.name, g: sex(p) } : null; },
    t: (c, s) => "A merchant speaks to " + F(s.n), d: (c, s) => "The merchant at the next table called " + F(s.n) + " “" + W[s.g].took + "” and asked where such a face had been hiding. " + F(s.n) + " is " + W[s.g].what + ", and this is not the first time. " + (s.g === "f" ? "She" : "He") + " looked at you over " + W[s.g].his + " cup and waited.",
    a: [
      { t: (c, s) => "“You're talking to " + W[s.g].what + ", you know.”", e: (c, L, s) => { const p = known(c).find((q) => q.name === s.n); if (p) bond(p, 3); P(L, "The merchant turned red, apologized twice and paid for the tea. “You didn't have to say anything,” said " + F(s.n) + " outside. “But the tea was good.”", "g"); } },
      { t: "Drink your tea and say nothing", e: (c, L, s) => { const p = known(c).find((q) => q.name === s.n); if (p) bond(p, 3); P(L, F(s.n) + " thanked the merchant and did not correct him. " + (s.g === "f" ? "She" : "He") + " told the story to the others that evening, and did the merchant's voice.", "g"); } },
      { t: "“He's right about the face.”", e: (c, L, s) => { const p = known(c).find((q) => q.name === s.n), well = p && (p.rel === undefined ? p.bond || 50 : p.rel) >= 45; if (p) bond(p, well ? 6 : -2); P(L, well ? F(s.n) + " laughed so hard that some of the tea ended up on the table." : F(s.n) + " put the cup down. The two of you do not know each other well enough for that.", well ? "g" : "n"); } },
    ] },
  you: { head: "ON THE ROAD", n: 2, again: 200, w: (c) => (looksLike(c) && c.rank >= 1 ? { g: c.gender === "f" ? "f" : "m" } : null),
    t: "The wrong key", d: (c, s) => "The woman at the inn called you “" + W[s.g].took + "” and gave you the key to " + W[s.g].bath + ". There are eleven people in line behind you.",
    a: [
      { t: (c, s) => (s.g === "f" ? "“I'm a woman, actually.”" : "“I'm a man, actually.”"), e: (c, L) => { c.standing = cl((c.standing || 0) + 1); P(L, "She looked at you again, laughed at herself, and gave you the other key and a peach. “You must hear that a lot,” she said.", "g"); } },
      { t: "Take the key and change it later", e: (c, L) => { P(L, "You gave it back to the boy who carries the towels. He did not ask, and brought you the right one.", "n"); } },
      { t: "“Thank you. That's kind of you.”", lean: { kind: 1 }, e: (c, L) => { note(c, "mistook", {}); P(L, "You bathed late, when nobody else was there. On the way out she wished the “" + W[c.gender === "f" ? "f" : "m"].took + "” a safe journey, and you wished her a good night.", "g"); } },
    ] },
});
