/* The five natures and what they make together.
   Clockwise, each beats the next: Fire, Wind, Lightning, Earth, Water, and back to Fire.
   A combined release has no wheel of its own: it is as strong and as weak as the natures inside it. That is why
   lightning puts out explosive clay, and why fire and ice come out even. */
export const NATURES = ["Fire", "Wind", "Lightning", "Earth", "Water"];
export const BEATS = { Fire: "Wind", Wind: "Lightning", Lightning: "Earth", Earth: "Water", Water: "Fire" };
export const MADE_OF = {
  "Ice Release": ["Water", "Wind"], "Lava Release": ["Earth", "Fire"], "Magnet Release": ["Wind", "Earth"], "Explosion Release": ["Earth", "Lightning"], "Storm Release": ["Water", "Lightning"],
  "Boil Release": ["Fire", "Water"], "Scorch Release": ["Fire", "Wind"], "Wood Release": ["Earth", "Water"], "Dust Release": ["Earth", "Wind", "Fire"], "Crystal Release": ["Earth", "Water"], "Swift Release": ["Wind", "Lightning"], "Steel Release": ["Earth", "Lightning"], "Mud Release": ["Water", "Earth"], "Typhoon Release": ["Wind", "Water"], "Tempest Release": ["Wind", "Water", "Lightning"], "Glass Release": ["Fire", "Earth", "Water"], "Meteor Release": ["Fire", "Earth", "Lightning"], "Blaze Release": ["Fire", "Lightning"],
};
/* the special releases of the world, without those that somebody makes later */
export const JOINED = Object.keys(MADE_OF);
export const partsOf = (n) => MADE_OF[n] || (BEATS[n] ? [n] : []);
/* natures that a player made: a bloodline of their own, or two releases worked into one technique. They count as what they
   are made of, everywhere: what beats them, the ground they leave, what they set off */
const OWN = {};
export function makeNature(name, from) { const p = [...new Set((from || []).flatMap(partsOf))]; if (!name || !p.length || BEATS[name]) return false; MADE_OF[name] = p; OWN[name] = 1; return true; }
export const isOwn = (n) => !!OWN[n];
export const actsAs = (n) => (OWN[n] ? MADE_OF[n] : n ? [n] : []);
export const pairName = (a, b) => [a, b].sort().join(" and ");
/* the release that two natures make, if they make one */
export const releaseOf = (list) => { const p = [...new Set((list || []).filter((x) => BEATS[x]))].sort().join(); return p.includes(",") ? Object.keys(MADE_OF).find((n) => !OWN[n] && MADE_OF[n].slice().sort().join() === p) || null : null; };
/* every release that these natures can make together. Several can come out of the same two, and people have to decide which one they work on */
export const madeFrom = (list) => { const l = [...new Set((list || []).filter((x) => BEATS[x]))]; return Object.keys(MADE_OF).filter((n) => !OWN[n] && MADE_OF[n].length > 1 && MADE_OF[n].every((x) => l.includes(x))); };
/* above 0 the first is stronger, below 0 the second is */
export function edge(a, d) { let n = 0; partsOf(a).forEach((x) => partsOf(d).forEach((y) => { if (BEATS[x] === y) n += 1; if (BEATS[y] === x) n -= 1; })); return n; }
/* what a technique of nature a is worth against somebody of nature d. If they also have a nature (others) that beats
   it, they meet it with that one, and there is no advantage left. */
export function natMult(a, d, others) {
  if (!a || !d) return 1; const pure = BEATS[a] && BEATS[d], n = edge(a, d);
  if (a === "Dust Release" && n <= 0) return 1.1; /* nothing holds together in front of it */
  if (n > 0) return (others || []).some((o) => o !== d && edge(o, a) > 0) ? 1 : pure ? 1.3 : 1.2;
  return n < 0 ? (pure ? 0.74 : 0.82) : 1;
}
/* the basic natures something is strong and weak against, for the labels */
export const strongVs = (n) => NATURES.filter((x) => edge(n, x) > 0);
export const weakTo = (n) => NATURES.filter((x) => edge(x, n) > 0);
/* the natures an old clan is known for. Most of its children have one of them */
export const NATURE_OF = { Uchiha: ["Fire"], Senju: ["Earth", "Water"], Uzumaki: ["Water", "Wind"], Sarutobi: ["Fire", "Earth"], Hatake: ["Lightning"], Nara: ["Earth"], Akimichi: ["Earth"], Yamanaka: ["Water"], Inuzuka: ["Wind"], Aburame: ["Earth"], Hyuga: ["Fire"], Sabaku: ["Wind", "Earth"], Kazekari: ["Wind"], Yuki: ["Water", "Wind"], Hozuki: ["Water"], Hoshigaki: ["Water"], Kaguya: ["Earth"], Terumi: ["Fire", "Earth"], Yotsuki: ["Lightning"], Kurogane: ["Lightning", "Water"], Kamizuru: ["Wind"], Gansaku: ["Earth", "Lightning"], Akabane: ["Fire", "Wind"], Kanagi: ["Earth", "Lightning"], Kazama: ["Wind", "Lightning"], Suisho: ["Earth"], Doroki: ["Water", "Earth"], Tsuchigumo: ["Earth"] };
const and = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);
export function matchLine(n) { const s = strongVs(n), w = weakTo(n), m = MADE_OF[n]; return (m && m.length > 1 ? "Made of " + and(m) + ". " : "") + (s.length ? "Strong against " + and(s) + "." : "Beats nothing outright.") + (w.length ? " Weak to " + and(w) + "." : " Weak to nothing."); }
