/* The game is written in American English, also in its code. Lives, clans, worlds and outfits that were saved before 23 still have some names in the British spelling, such as "favour" or "armour".
   Whatever comes out of the browser's storage or out of a file goes through here once, so that everything after that knows one spelling only.
     american(x)      changes the names of fields, and values that are an id. What somebody has typed, and every sentence, stays as it is
     fromStore(text)  JSON.parse, and then american */
const WAS = [["armour", "armor"], ["colour", "color"], ["favour", "favor"], ["honour", "honor"], ["harbour", "harbor"], ["labour", "labor"], ["rumour", "rumor"], ["neighbour", "neighbor"], ["behaviour", "behavior"], ["defence", "defense"], ["theatre", "theater"], ["centre", "center"], ["sabre", "saber"], ["judgement", "judgment"], ["practis", "practic"], ["learnt", "learned"], ["burnt", "burned"], ["grey", "gray"], ["organis", "organiz"], ["speciality", "specialty"]]; // british-ok
const ANY = new RegExp(WAS.map((w) => w[0]).join("|"), "i"), EACH = WAS.map(([a, b]) => [new RegExp(a, "gi"), b]), ID = /^[a-z][A-Za-z0-9_:.+-]{0,60}$/;
const word = (s) => EACH.reduce((t, [r, b]) => t.replace(r, (m) => (m === m.toUpperCase() ? b.toUpperCase() : m[0] === m[0].toUpperCase() ? b[0].toUpperCase() + b.slice(1) : b)), s);
const isOld = (s) => ID.test(s) && ANY.test(s);
function walk(x) {
  if (typeof x === "string") return isOld(x) ? word(x) : x; if (!x || typeof x !== "object") return x;
  if (Array.isArray(x)) { for (let i = 0; i < x.length; i++) x[i] = walk(x[i]); return x; }
  Object.keys(x).forEach((k) => { const v = walk(x[k]), n = isOld(k) ? word(k) : k; if (n !== k) { delete x[k]; if (x[n] === undefined) x[n] = v; } else x[k] = v; }); return x;
}
export const american = (x, text) => (text !== undefined && !ANY.test(text) ? x : walk(x));
export const fromStore = (text) => american(JSON.parse(text), text);
