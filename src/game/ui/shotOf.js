/* Which large moment belongs to whom. Shared by the scenes (ui/decisionPic.jsx), the eyes that open (ui/eyeFilm.jsx) and the breaks in a fight (screens/cutIn.jsx).
     signFor(c, who, want)   the sign of their clan or their power (ui/signs.js). who: null for you. want: a power that the text is about
     signOn(c, who, want, k)     the same, with the number of the picture
     mindOf(heart, mood, near)   { kind, feel }: how they do it, and why
     eyeOf(code, c)          the eye of a line: t1 t2 t3 mk emk rin rinne by te own
     altFor(c, who)          the first or the second picture of their clan. It changes from time to time, so that nobody always does the same */
import { clanOf } from "../systems/road.js";
import { CLAN_OF_KG as KG_SIGN } from "../data/clanOfBlood.js";
import { NATURE_SIGN, SIGNS, signOf } from "./signs.js";
import { kindOf } from "../data/runFaces.js";
import { eyesOf } from "./eyeArt.js";
import { ownClan } from "../data/clanFilm.js";
import { signParts } from "./clanSigns.js";

/* powers that go by another name somewhere else, and what missing-nin have found on the road (data/spikes.js). A dot and a number: always this picture. 0: whatever their clan can do */
const SAME = { gates7: "gates", susanoo: "mangekyo", eyes: "mangekyo", seal: "curse", chakra: "beast", sword: "Hoshigaki.0", poison: "Kazekari.1", puppet: "Kazekari.0", pack: "Inuzuka.1", heart: "dark", still: "sage", hate: 0, pills: 0, scroll: 0, nature: 0 };
const sum = (t) => { let h = 7; for (const x of String(t)) h = (h * 31 + x.charCodeAt(0)) >>> 0; return h; };
export function signFor(c, who, want) {
  const w = SAME[want] === undefined ? want : String(SAME[want] || "").split(".")[0]; if (w && w !== "blood" && SIGNS[w]) return w;
  if (who) { const n = String(who.clan || clanOf(who.name || who.n || "") || ""); return SIGNS[n] && n !== "Civilian-born" ? n : signOf({ kg: who.kg }) !== "Civilian-born" ? signOf({ kg: who.kg }) : NATURE_SIGN[who.nature] && sum(who.name || who.n) % 3 ? NATURE_SIGN[who.nature] : "Civilian-born"; }
  const kg = c.kg || (((c.trails || {}).leads || {}).blood || {}).kg, own = c.myClan && c.clan === c.myClan.name ? c.myClan.kg || {} : null; if (w === "blood" && KG_SIGN[kg]) return KG_SIGN[kg]; if (SIGNS[c.clan] && c.clan !== "Civilian-born") return c.clan; if (KG_SIGN[kg]) return KG_SIGN[kg];
  if (own) { const k = [own.n, own.name].concat(own.ways || []).find((x) => KG_SIGN[x]); if (k) return KG_SIGN[k]; } const n = (c.natures || [])[0]; return NATURE_SIGN[n] || "Civilian-born";
}
/* a clan that somebody has founded has its own color */
export const colorFor = (c, who) => (!who && c.myClan && c.clan === c.myClan.name && c.myClan.kg ? c.myClan.kg.color || undefined : undefined);
export const altFor = (c, who, k) => (sum((who ? who.name || who.n : c.name) + (k || "")) + Math.floor((c.year || 0) / 2)) % 2;
/* a family that somebody has made shows what its power looks like, as it was chosen with the clan (data/clanFilm.js). What the text is about comes first */
const ownFor = (c, who, want) => { const K = ownClan({ ...c, clan: (c.myClan || {}).name }), w = SAME[want] === undefined ? want : String(SAME[want] || "").split(".")[0]; return K && (who ? who.clan : c.clan) === K.name && !(w && w !== "blood" && SIGNS[w]) ? signParts(K) : null; };
/* both at once: { sign, alt }, and own: for the clan that somebody has made */
export const signOn = (c, who, want, k) => { const fix = String(SAME[want] || "").split(".")[1], own = ownFor(c, who, want); return { sign: signFor(c, who, want), alt: fix === undefined ? altFor(c, who, k) : +fix, ...(own ? { own } : {}) }; };
const FEEL = { angry: "rage", grief: "grief", sad: "grief", ashamed: "grief", pain: "rage", afraid: "guard", worried: "guard", brave: "guard", tender: "guard", warm: "guard", glad: "pride", sly: "pride", content: "calm", cold: "calm", rest: "calm", thinking: "calm", relieved: "calm" };
export function mindOf(heart, mood, near) { const h = heart || {}; return { kind: kindOf(h), feel: FEEL[mood] || (near ? "guard" : ["reckless", "charming", "jealous"].includes(h.temper) ? "pride" : "calm") }; }
export function eyeOf(code, c) {
  const e = c.eye || {}, m = { k: "mangekyo", p: e.pattern || e.power || "black", p2: e.power2, sd: e.seed }, S = (n) => ({ k: "sharingan", n }); return { t1: { e: S(1) }, t2: { e: S(2), had: S(1) }, t3: { e: S(3), had: S(2) }, mk: { e: m, had: S(3) }, sus: { e: m, had: m }, emk: { e: { ...m, e: true }, had: { ...m, p2: undefined } }, rin: { e: { k: "rinnegan", n: 0 }, had: e.t === "Sharingan" ? { ...m, e: !!e.eternal } : undefined }, rinne: { e: { k: "rinne" }, had: { k: "rinnegan", n: 0 } }, by: { e: { k: "byakugan" } }, te: { e: { k: "tenseigan" }, had: { k: "byakugan" } }, own: { e: eyesOf(c, true) || { k: "byakugan" } } }[code] || { e: S(1) };
}
/* the two of you: which memory it is, and how old each of you was in it. beat: then, hand, taken, road, last (ui/bondShots.js) */
export function bondOf(c, p, tie, beat) {
  const age = p && (typeof p.age === "number" ? p.age : p.b ? (c.year || 0) - p.b : c.age), d = (age || c.age || 20) - (c.age || 20), kin = tie === "kin", then = kin ? (d >= 15 ? [2, 0] : d <= -15 ? [0, 2] : d > 0 ? [2, 1] : [1, 2]) : ["friend", "rival", "nemesis", "love", "home"].includes(tie) && Math.abs(d) > 9 ? (d > 0 ? [1, 0] : [0, 1]) : null;
  return { tie, beat: beat === "taken" ? "hand" : beat || "then", taken: beat === "taken", then };
}
