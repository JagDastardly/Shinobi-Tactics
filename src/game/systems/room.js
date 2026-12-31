/* Your own room, and what stands in it. The things are in data/furniture.js, how they are drawn in ui/furniture.js, the page is modals/room.jsx.
   c.room = { own: { id: { y, how, home, from } }, at: { wall, hang, rug, left, right: id } }
     canBuy(c, id)          null, or why not          priceOfThing(c, id)   at home it costs less than from abroad
     obtain(c, id, how, from)   how: "bought", "gift", "made", "found". Everything that gives somebody a thing goes through here, also crafting
     put(c, spot, id) · takeAway(c, spot) · thingsIn(c) for the picture: [{ spot, id }]
     cozy(c)                how much of a home it is, 0 to 5: a little health every year, and people who live with you get on better
   A room belongs to a place. Whoever leaves the village leaves their things behind, and finds them again if they ever come home */
import { FURNITURE, SPOTS } from "../data/furniture.js";
import { VILLAGES } from "../data/villages.js";
import { P, cl, money } from "../core/helpers.js";
import { likeOf } from "../core/where.js";
import { fighting, frictionOf } from "../world/friction.js";
import { villageExists } from "../world/kagelines.js";
import { vName2 } from "../world/incidents.js";
import { onHeir, onYear, provide } from "./registry.js";

const roomOf = (c) => c.room || (c.room = { own: {}, at: {} });
/* where you live: your village, or the road */
export const livesAt = (c) => (c.rogue || c.missing ? "road" : c.village || "road");
export const owned = (c) => Object.keys((c.room || {}).own || {}).filter((id) => FURNITURE[id]);
export const here = (c, id) => (((c.room || {}).own || {})[id] || {}).home === livesAt(c);
const fits = (spot, id) => { const f = FURNITURE[id]; return !!f && (f.at === spot || (f.at === "floor" && (spot === "left" || spot === "right"))); };
export const spotsFor = (id) => Object.keys(SPOTS).filter((s) => fits(s, id));
export const thingsIn = (c) => Object.entries((c.room || {}).at || {}).filter(([s, id]) => FURNITURE[id] && here(c, id) && fits(s, id)).map(([spot, id]) => ({ spot, id }));
export const local = (c, id) => likeOf(c, c.village) === FURNITURE[id].v || (c.cult || {}).vid === FURNITURE[id].v;
export const landOf = (id) => (VILLAGES.find((v) => v.id === FURNITURE[id].v) || {}).land || "country";
export const priceOfThing = (c, id) => Math.round((FURNITURE[id].p * (local(c, id) ? 1 : 1.5)) / 500) * 500;
export function canBuy(c, id) {
  const f = FURNITURE[id]; if (!f) return "Nobody sells this"; if (livesAt(c) === "road") return "You have no room of your own on the road"; if (((c.room || {}).own || {})[id]) return here(c, id) ? "You have it" : "Yours is still in " + vName2(c.homeland || c.village); if (c.age < 8) return "You are too young to buy furniture";
  if (!local(c, id) && villageExists(c, f.v) && !c.rogue && fighting(c, c.village, f.v)) return "Not while you are at war with " + vName2(f.v); if (!local(c, id) && villageExists(c, f.v) && !c.rogue && c.village && frictionOf(c, c.village, f.v).n >= 72) return "No merchant crosses that border at the moment";
  const p = priceOfThing(c, id); return c.ryo < p ? "You need " + money(p - c.ryo) + " more" : null;
}
/* it comes into the room at once if there is a free place for it */
export function obtain(c, id, how, from) { const R = roomOf(c); if (!FURNITURE[id] || R.own[id]) return false; R.own[id] = { y: c.year, how: how || "found", home: livesAt(c), ...(from ? { from } : {}) }; const s = spotsFor(id).find((q) => !R.at[q] || !FURNITURE[R.at[q]] || !here(c, R.at[q])); if (s) R.at[s] = id; return true; }
export function buy(c, L, id) { if (canBuy(c, id)) return false; const p = priceOfThing(c, id); c.ryo -= p; obtain(c, id, "bought"); P(L, "You bought something for your room: " + FURNITURE[id].n + ", for " + money(p) + ".", "n"); return true; }
export function put(c, spot, id) { const R = roomOf(c); if (!R.own[id] || !here(c, id) || !fits(spot, id)) return false; Object.keys(R.at).forEach((s) => { if (R.at[s] === id) delete R.at[s]; }); R.at[spot] = id; return true; }
export function takeAway(c, spot) { if (c.room && c.room.at) delete c.room.at[spot]; }
export function sell(c, L, id) { const R = roomOf(c), p = Math.round(FURNITURE[id].p * 0.4 / 500) * 500; if (!R.own[id] || !here(c, id) || R.own[id].how === "gift") return false; Object.keys(R.at).forEach((s) => { if (R.at[s] === id) delete R.at[s]; }); delete R.own[id]; c.ryo += p; P(L, "You sold something from your room: " + FURNITURE[id].n + ", for " + money(p) + ".", "n"); return true; }
export const cozy = (c) => Math.min(5, thingsIn(c).length);
/* how you got it, in words */
export const howOf = (c, id) => { const o = ((c.room || {}).own || {})[id]; return o ? (o.how === "gift" ? "A present" + (o.from ? " from " + o.from : "") : o.how === "made" ? "You made it yourself" : o.how === "bought" ? "Bought" : "Found") + " in " + o.y : ""; };
onYear("room", (c) => { if (c.watching || c.alive === false) return; const n = cozy(c); if (n >= 2) c.health = cl(c.health + Math.floor(n / 2)); if (n >= 3 && c.spouse && c.spouse.rel !== undefined) c.spouse.rel = cl(c.spouse.rel + 1); });
/* whoever comes after you in the same house keeps your things */
onHeir("room", (old, nc) => { const l = owned(old).filter((id) => here(old, id)); if (!l.length || livesAt(old) !== livesAt(nc)) return; nc.room = { own: Object.fromEntries(l.map((id) => [id, { ...old.room.own[id], how: "gift", from: old.name }])), at: { ...old.room.at } }; });
/* somebody whom you have helped sends something from their own country */
provide("roomGift", (c, L, land, from) => { if (livesAt(c) === "road" || c.age < 10) return false; const v = likeOf(c, land), l = Object.keys(FURNITURE).filter((id) => FURNITURE[id].v === v && !((c.room || {}).own || {})[id]); if (!l.length) return false; const id = l[Math.floor(Math.random() * l.length)]; if (!obtain(c, id, "gift", from)) return false; P(L, "A few weeks later a parcel came from " + from + ", as a thank-you: " + FURNITURE[id].n + ". It is in your room.", "g"); return true; });
provide("furnish", obtain); provide("thingsIn", thingsIn);
