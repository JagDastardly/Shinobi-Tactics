/* Last look at any line before a player reads it.
   Every sentence in the game is assembled from names, and names bring their own
   articles: "The" + "The Fire Temple", "A " + "innkeeper". Fixing each sentence by hand
   only fixes that sentence, so the log, the news and the Chronicle all pass through here. */
import { plain } from "./ids.js";

/* words that start with a vowel letter and a consonant sound */
const SOUNDS_HARD = /^(one|once|uni|use|usa|usu|uti|eu|ewe|ur[aeiou])/i;

/* What people call somebody: the word in front of the name of the family. A few people of the story are called by the other word.
   Whoever needs a first name asks here */
const CALLED = { "Might Guy": "Guy", "Might Duy": "Duy", "Rock Lee": "Lee", "Kashin Koji": "Koji", "Killer B": "B", "Blue B": "Blue B", "Lady Chiyo": "Chiyo" };
/* the number that nobody can see stays with the first name, so that a text always says which of two people it means (ui/nameLayer.jsx). To compare names, use calledAs */
/* what somebody is to you whom you have married. Only for people of an old life, of whom nothing is known, it follows from who you are */
export const spouseWord = (c, s) => { const q = s || (c || {}).spouse || {}; return (q.gender || q.g || (c.gender === "f" ? "m" : "f")) === "f" ? "wife" : "husband"; };
export const firstName = (n) => { const r = String(n === undefined || n === null ? "" : n), t = plain(r); return CALLED[t] || (/^the /i.test(t) ? "the " + t.slice(4) : r.split(" ")[0]); };
export const calledAs = (n) => plain(firstName(n));

/* Ren, Sora and Emi */
export const andList = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);

/* " in 984", for somebody who left a village, or nothing if nobody knows when it was */
export const leftIn = (p) => (p && p.left ? " in " + p.left : "");

/* how long the name of a technique can be. "Lightning Release: Heavenly Prison of a Thousand Birds" has 54 letters */
export const NAME_MAX = 60;
export function tidy(txt) {
  if (typeof txt !== "string") return txt;
  return txt
    .replace(/\bTHE THE\b/g, "THE")
    .replace(/\b([Tt])he [Tt]he\b/g, "$1he")
    .replace(/\b([Aa]) ([Aa]n?|[Tt]he) (?=[a-z])/g, (m, a, b) => (a === "A" ? b.charAt(0).toUpperCase() + b.slice(1) : b) + " ")
    .replace(/\ba ([aeiouAEIOU][a-zāēīōū]+)/g, (m, w) => (SOUNDS_HARD.test(w) ? m : "an " + w))
    /* a capital A is only an article at the start of a sentence: "Plan A is on" is not */
    .replace(/(^|[.!?:"“—] ?)A ([aeiouAEIOU][a-zāēīōū]+)/g, (m, b, w) => (SOUNDS_HARD.test(w) ? m : b + "An " + w))
    .replace(/\b([Aa]) (?=[AS]-rank)/g, "$1n ")
    .replace(/([a-z,;]) {2,}(?=\S)/g, "$1 ")
    /* "the Ash Terraces" is written small in the middle of a sentence and not at the beginning of one */
    .replace(/(^|[.!?][”"]? )the (?=[A-Z])/g, "$1The ")
    /* and the other way around: "a member of The Fire Temple" */
    .replace(/([a-zāēīōū0-9,;]) The (?=[A-Z])/g, "$1 the ")
    /* a sentence that begins with "a shinobi" or "the new town" */
    .replace(/^[a-z](?=[^.]* .*[.!?”]$)/, (m) => m.toUpperCase())
    .replace(/ +([,.;!?])(?=\s|$)/g, "$1")
    .replace(/([^.])\.\.(?=\s|$)/g, "$1.");
}
