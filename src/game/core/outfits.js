/* Who wears what, and why. The clothes themselves are in data/outfits.js, and everything that draws a person passes through here (ui/figures.js).
     suit(l, who)      the look l, dressed for who somebody is, and with what they carry. who: { name, vid, like, rank, rogue, temper, traits, year, fear, mine, seat, own }
                         vid: the village they belong to, or the one they left    like: the village whose customs that one has    fear: 0 to 2, how much a missing-nin is feared
                         mine: it is the player, who has chosen every piece    seat: a daimyo    own: the name of a village that somebody has founded
     vestFor(who)      which vest somebody may wear: { v, r, c }, or null. Only a Chunin or a Jonin, and only that of their own village
     outlaw(who, s)    the clothes of a missing-nin, as parts of a look: a way of dressing for each temperament, in what is left of the village they come from
     maskFor(who)      the mask a missing-nin wears, or null. Only one in ten has one (WORN in data/masks.js), and it comes from the village they left
     setsOf(l, who)    whole outfits that you can put on: [{ id, n, d, fits }]        putOn(l, id, who)   the look with one of them on. What you wore before is kept in l.mine
     plainly(l)        without the vest, the clothes of a missing-nin and everything they carry: in bed, at a wedding or a funeral, or as a child
     indoors(l)        at home, at a sickbed or in a schoolroom: no mask, no weapon, and nothing large on the back
     recipeOf(x)       the entry in VESTS that belongs to { v, r, c }
   A vest is a mark of a rank, and black coats with fur and spikes are for people who have left. Whoever loses the one or is forgiven for the other has their own clothes on again. Nothing is deleted:
   it is still written down in the look, and comes back when it is true again */
import { EXTRAS, ORIGINS, OWN_DYES, STYLES, STYLE_OF, VESTS, VEST_NAME } from "../data/outfits.js";
import { ANYWHERE, MASKS, WORN } from "../data/masks.js";
import { TEMPERS, TRAITS } from "../data/gifts.js";
import { CLOTHES, EXTRA_DYES, PARTS, hidden, jawMasked, mixHex, roadMasked } from "../data/looks.js";
import { GEAR, NO_GEAR, isJar } from "../data/accessories.js";
import { geared } from "./accessories.js";
import { RELEASE, bonesOf, keepsOwn } from "../data/kaguya.js";

const hash = (s) => { let h = 7; for (let i = 0; i < String(s).length; i++) h = (h * 31 + String(s).charCodeAt(i)) >>> 0; return h; };
/* a throw for a name that does not depend on another throw for the same name */
const roll = (s, n) => { let h = hash(s); h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; h = Math.imul(h, 3266489917) >>> 0; return ((h ^ (h >>> 16)) >>> 0) % n; };
/* the first villages had chest armor in the color of the village. Vests came later */
export const FIRST_VEST = 927, PLAIN_UNTIL = 969;
export const rankOfVest = (rank) => (rank >= 4 ? 4 : rank === 3 ? 3 : 0);
export function vestFor(w) {
  if (!w || w.rogue || w.seat || !w.vid || (w.year && w.year < FIRST_VEST)) return null; const r = rankOfVest(w.rank || 0); if (!r) return null;
  const v = VESTS[w.vid] ? w.vid : VESTS[w.like] ? w.like : null; if (!v) return null; return { v, r, ...(w.own ? { c: OWN_DYES[hash(w.own) % OWN_DYES.length][r] } : {}), ...(w.year && w.year < PLAIN_UNTIL ? { y: PLAIN_UNTIL - 1 } : {}) };
}
export const recipeOf = (x) => { const V = x && VESTS[x.v] && VESTS[x.v][x.r]; return V ? (x.c ? { ...V, c: { ...V.c, ...x.c } } : V) : null; };
/* what can be under a vest. A robe or a coat is too wide for it */
const FLAT = ["tee", "mesh", "collar", "gi", "track", "wrap", "tunic", "stripes", "dress", "long", "shirt", "onearm", "bind"], WIDE = ["robe", "suit", "blazer", "hoodie", "open", "monk", "armor", "bare", "vest"];
const plainOf = (l) => ({ ...l, ...(l.top === "vest" ? { top: "long", topC: l.trimC } : {}), ...(l.over === "vest" ? { over: "none" } : {}) });
/* a vest over what somebody has on already */
export function vested(l, x, open) {
  const V = recipeOf(x); if (!V) return plainOf(l); const b = plainOf(l), belt = V.p.some((p) => p[0] === "belt");
  return { ...b, ...(WIDE.includes(b.top) && !(b.top === "gi") ? { top: b.under && FLAT.includes(b.under) ? b.under : V.w.top, topC: b.under && FLAT.includes(b.under) ? b.underC : V.w.topC, trimC: V.w.trimC || b.trimC, under: "none" } : {}), over: "vest", vest: { v: x.v, r: x.r, ...(x.c ? { c: x.c } : {}) }, ...(x.y ? { vestY: x.y } : {}), vestOpen: open ? 1 : 0, coat: "none", ...(belt ? { waist: "none" } : {}), ...(b.neck === "scarf" && V.p.some((p) => p[0] === "collar") ? { neck: "none" } : {}) };
}
/* the clothes that go with it, for somebody who has not chosen any */
export const withVest = (v, r) => { const V = recipeOf({ v, r }); return V ? { under: "none", coat: "none", waist: "none", neck: "none", hands: "none", mask: "none", ...V.w, over: "vest", vest: { v, r } } : null; };

/* ---------- missing-nin ---------- */
const deep = (c, f) => mixHex(c, "#1a1216", f), SLOTS = { under: "none", over: "none", coat: "none", coatP: "none", ruff: "none", pad: "none", padAt: "left", chest: "none", waist: "none", neck: "none", mask: "none", hands: "none", hem: "none" };
const colorsOf = (o, s) => ({ topC: ["gild", "vesper"].includes(s) ? o.k : o.k2, trimC: s === "mantle" ? deep(o.a, 0.2) : o.m, legsC: o.k2, coatC: o.k, patC: o.a, coatT: o.m, neckC: s === "cowl" ? mixHex(o.k, "#6b6258", 0.16) : deep(o.a, s === "mantle" ? 0.3 : 0.24), overC: o.k, overT: o.a, underC: "#2b2a31", feetC: "#17151b", handC: "#201d26" });
export const styleFor = (temper) => STYLE_OF[temper] || "tails";
export const extrasOf = (traits) => (traits || []).filter((t) => EXTRAS[t]).slice(0, 2);
const originOf = (who) => (ORIGINS[who.vid] ? who.vid : ORIGINS[who.like] ? who.like : "none");
/* whoever is close to you takes the mask off when you are together (near) */
export function maskFor(who) { if (!who || !who.rogue || who.mine || who.near || roll("mask:" + who.name, WORN)) return null; const v = originOf(who); return MASKS[v] ? `k-${v}-${roll("which mask:" + who.name, MASKS[v].length)}` : "k-" + ANYWHERE[roll("which mask:" + who.name, ANYWHERE.length)]; }
export function outlaw(who, s0, plain) {
  const s = STYLES[s0] ? s0 : styleFor(who.temper), v = originOf(who), o = ORIGINS[v], S = STYLES[s], f = who.fear || 0, l = { ...SLOTS, ...colorsOf(o, s), hem: o.hem, clasp: o.clasp, vestOf: v, ...S.on }; if (f > 0 && l.pad === "none") l.pad = o.shoulder; if (f > 1 && l.coat !== "none") l.coatP = o.weave;
  if (!plain) extrasOf(who.traits).forEach((t) => Object.assign(l, EXTRAS[t].on)); const m = maskFor(who); if (m) l.mask = m; return l;
}
/* a mask over the whole face leaves no room for a hat or glasses, and the headband goes around the arm */
const under = (l) => (roadMasked(l) ? { ...l, hat: "none", glasses: "none", tie: (l.tie || "none") !== "none" ? l.tie : BANDED.includes(l.hat) || l.hat === "none" ? "arm" : "none" } : l);
/* the face, the hair and the headband stay, and so does a mask that somebody has always worn */
const COVERS = ["cloth", "wraps", "filter", "scarf", "none"], BANDED = ["band", "tilt", "tiltL", "side", "hair", "long", "cap", "back", "guard"];
function wearing(l, o) {
  const hat = o.hat || (BANDED.concat("straw", "hood", "r-brim").includes(l.hat) ? l.hat : "none"), mask = o.mask !== "none" ? o.mask : COVERS.includes(l.mask) && l.mask !== "wraps" ? "none" : l.mask; const n = { ...l, ...o, hat, mask, carry: o.carry || l.carry, tie: o.tie || (hat === "none" ? l.tie || "none" : "none") }; delete n.vest; return under(n);
}
/* what only a missing-nin has, taken off */
const isRag = (k, id) => typeof id === "string" && (PARTS[k] || []).some((p) => p.id === id && p.need === "rogue"), HELD = ["coat", "over", "waist", "neck", "mask", "hat", "hands", "coatP", "ruff", "pad", "chest"];
export const tame = (l) => { if (!HELD.some((k) => isRag(k, l[k]))) return l; const n = { ...l }; HELD.forEach((k) => { if (isRag(k, n[k])) n[k] = "none"; }); return n; };
/* somebody in bed, at a wedding or a funeral, or as a child: no vest, nothing that a missing-nin wears, and nothing they carry */
export const plainly = (l) => { const n = tame({ ...plainOf(l), ...NO_GEAR }); return { ...n, over: n.over === "armor" ? "none" : n.over, vest: undefined, helm: undefined }; };
/* At home, at a sickbed and in a schoolroom nobody has a mask on, or a weapon with them. A jar with sand goes wherever its owner goes, and so does whatever is small */
const SMALL = ["beads", "magatama", "mirror"];
export const indoors = (l) => ({ ...l, carry: isJar(l.carry) ? l.carry : "none", side: (GEAR[l.side] || {}).arm ? "none" : l.side, thigh: l.thigh === "weights" ? l.thigh : "none", sling: SMALL.includes(l.sling) ? l.sling : "none", mask: hidden(l) || jawMasked(l) || /^r-/.test(l.mask || "") ? "none" : l.mask });
/* how they look at people. A face that a player has drawn keeps its own mouth */
const WIDE_EYES = ["large", "wide", "round", "lashes"], stare = (l, s, mine) => { const f = STYLES[s].face; return { ...f, lid: (f.lid || 0) + (WIDE_EYES.includes(l.eyes) ? 0.16 : 0), ...(mine ? { mouth: undefined } : {}), rest: 1 }; };
/* which of the ways of dressing it is, by its coat: for the look on a player's face */
export const wayOf = (l) => Object.keys(STYLES).find((k) => (STYLES[k].on.coat ? STYLES[k].on.coat === l.coat : l.over === "r-vest"));

/* ---------- everybody ---------- */
/* how many of them wear the vest when nobody tells them to. In Yugakure hardly anybody does, and in Kumogakure nearly everybody */
const HABIT = { konoha: 80, suna: 76, kiri: 84, kumo: 88, iwa: 84, ame: 82, taki: 66, kusa: 68, oto: 60, uzu: 74, yuki: 82, yu: 42 };
const wears = (who) => hash("vest:" + who.name) % 100 < (HABIT[who.like] || HABIT[who.vid] || 76);
/* the clothes first, and then what they carry over them (core/accessories.js) */
export const suit = (l, who) => { const x = boned(dressed(l, who), who); return x && who ? geared(x, who) : x; };
/* Bone that grows out of a Kaguya. You have chosen for yourself what you show, as long as you have the release. For everybody else their name decides */
function boned(l, who) {
  if (!l || !who || (l.body && l.body !== "ninja") || l.shape) return l; if (who.mine) return l.bone && l.bone !== "none" && who.kg !== RELEASE ? { ...l, bone: "none" } : l;
  /* kg is not known in lives from before c.art 6, where nobody gets a new look (core/wearer.js) */ if (who.clan !== "Kaguya" || who.kg === undefined) return l; const b = bonesOf({ ...who, kid: who.plain && l.kid }); return { ...l, horn: l.horn && l.horn !== "none" ? l.horn : b.horn || "none", bone: b.bone || "none" };
}
/* the robes of a clan, which many of its people would rather wear than the vest of a village */
const robed = (l, who) => who.clan === "Kaguya" && /^kg-/.test(l.top || "") && keepsOwn(who.name || "", !!who.rogue);
function dressed(l, who) {
  if (!l || !who || (l.body && l.body !== "ninja") || l.shape) return l; const has = l.over === "vest" || l.top === "vest", x = vestFor(who);
  if (who.mine) { const q = who.rogue ? under(l) : tame(l), w = who.rogue ? wayOf(q) : null; if (!has) return w ? { ...q, feel: stare(q, w, 1) } : q; return x ? vested(q, { ...x, r: Math.min(x.r, q.vestR || x.r) }, q.over === "vest" && q.top !== "vest" && q.vestOpen !== 0) : plainOf(q); }
  if (robed(l, who)) { const own = plainOf({ ...l, vest: undefined }); return who.rogue ? { ...own, feel: stare(l, styleFor(who.temper || "patient")) } : own; }
  if (who.rogue) { const w = who.temper ? who : { ...who, temper: TEMPERS[hash("way:" + who.name) % TEMPERS.length] }; return { ...wearing(plainOf(l), outlaw(w)), band: l.band, feel: stare(l, styleFor(w.temper)) }; }
  if (l.vest && x) return vested({ ...l, vest: undefined, over: "vest" }, x, hash("open:" + who.name) % 5 === 0); if (x && (has || wears(who))) return vested({ ...l, coat: "none" }, x, hash("open:" + who.name) % (has && l.over === "vest" ? 3 : 5) === 0); return has || l.vest ? plainOf({ ...l, vest: undefined }) : l;
}

/* ---------- what you can put on ---------- */
export const temperOf = (c) => ((c.traits || []).find((t) => TRAITS[t.id] && TRAITS[t.id].temper) || {}).id || "patient";
export const traitsOf = (c) => (c.traits || []).map((t) => t.id).filter((id) => TRAITS[id] && !TRAITS[id].temper);
/* fits: it is the one that goes with who you are */
export function setsOf(l, who, name) {
  const o = [], x = vestFor(who); if (l.mine) o.push({ id: "own", n: "Your Own Clothes", d: "What you wore before you put one of these on." }); if (x) for (let r = 3; r <= x.r; r++) o.push({ id: "vest" + r, n: VEST_NAME[r], d: x.c ? VESTS[x.v][r].own : VESTS[x.v][r].d, fits: r === x.r });
  if (who.rogue) { const mine = styleFor(who.temper); [mine].concat(Object.keys(STYLES).filter((s) => s !== mine)).forEach((s) => o.push({ id: "out:" + s, n: STYLES[s].n, d: STYLES[s].d.replace("{o}", name || "your old village"), fits: s === mine })); } return o;
}
const clothesOf = (l) => Object.fromEntries(CLOTHES.filter((k) => l[k] !== undefined && k !== "glasses").map((k) => [k, l[k]]));
export function putOn(l, id, who) {
  const own = l.mine || clothesOf(l); if (id === "own") { const n = { ...l }; delete n.mine; EXTRA_DYES.concat("clasp", "vestR", "vestOpen").forEach((k) => { delete n[k]; }); return { ...n, ...SLOTS, ...own }; }
  if (/^vest/.test(id)) { const b = plainOf(tame({ ...l, ...(l.mine ? { ...SLOTS, ...own } : {}) })); return { ...b, over: "vest", vestR: +id.slice(4), vestOpen: 0, coat: "none", mine: own }; }
  /* what you carry is your own business */ return { ...wearing(plainOf(l), outlaw(who, id.slice(4))), carry: l.carry, mine: own };
}
export const setNow = (l) => { if (l.over === "vest" || l.top === "vest") return "vest" + (l.vestR || 4); const w = wayOf(l); return w ? "out:" + w : "own"; };
