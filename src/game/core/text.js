/* Last look at any line before a player reads it.
   Every sentence in the game is assembled from names, and names bring their own
   articles: "The" + "The Fire Temple", "A " + "innkeeper". Fixing each sentence by hand
   only fixes that sentence, so the log, the news and the Chronicle all pass through here. */

/* words that start with a vowel letter and a consonant sound */
const SOUNDS_HARD = /^(one|once|uni|use|usa|usu|uti|eu|ewe|ur[aeiou])/i;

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
    .replace(/ +([,.;!?])(?=\s|$)/g, "$1")
    .replace(/([^.])\.\.(?=\s|$)/g, "$1.");
}
