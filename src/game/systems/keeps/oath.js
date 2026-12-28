/* The oath of the Nara, the Akimichi and the Yamanaka. Children of the three clans are put on one team in every generation.
   They wear their parents' earrings until they are Chunin, and then swear the same oath: c.oath3 = { y, with: [names] } */
import { P, bornName, cl, roll } from "../../core/helpers.js";
import { MOVES } from "../../data/jutsu.js";
import { chron } from "../../world/chronicle.js";
import { onHeir, onYear, provide } from "../registry.js";
import { queueScene, scenes } from "../scenes.js";
import { mindOf, warm } from "../cell.js";
import { keepMove } from "../keep.js";
import { F } from "./folks.js";

export const THREE = ["Nara", "Akimichi", "Yamanaka"];
export const ofThree = (c) => THREE.includes(c.clan) && !c.myClan;
/* the squad you are given: the other two clans, unless history has already put somebody there */
provide("squadOfThree", (c) => {
  if (!ofThree(c) || c.canonId || c.rogue) return; const free = (c.team || []).filter((p) => p && !p.canon && p.alive !== false), clans = THREE.filter((n) => n !== c.clan && !(c.team || []).some((p) => String(p.name).endsWith(" " + n)));
  free.slice(0, clans.length).forEach((p, i) => { const g = p.gender || (roll(50) ? "m" : "f"); p.gender = g; p.name = bornName(g, clans[i]); p.mind = null; p.rel = cl((p.rel || 45) + 12); p.known = 1; mindOf(c, p); });
});
const others = (c) => (c.team || []).filter((p) => p && p.alive !== false && THREE.some((n) => n !== c.clan && String(p.name).endsWith(" " + n)));
export const sworn = (c) => (c.oath3 ? (c.team || []).concat(c.gone || []).filter((p) => p && p.alive !== false && !p.dead && c.oath3.with.includes(p.name)) : []);
onYear("the oath", (c) => { if (!ofThree(c) || c.oath3 || c.watching || c.alive === false || c.rank < 3 || c.rogue || others(c).length < 1 || (c.scenes || []).some((s) => s.k === "keep:oath")) return; queueScene(c, "keep:oath", {}); });
scenes({ "keep:oath": { who: false, ok: (c) => ofThree(c) && others(c).length > 0, head: "THREE CLANS", t: "You give the earrings back", d: (c) => { const l = others(c).map((p) => F(p.name)); return "Children of the Nara, the Akimichi and the Yamanaka wear their parents' earrings until they are Chunin. Today you and " + l.join(" and ") + " give them back, and are given new ones. " + (c.oathBefore && c.oathBefore.by !== c.name ? c.oathBefore.by + " swore the same oath in " + c.oathBefore.y : "Your parents swore the same oath") + ": to protect the village, and each other, and whoever comes after them."; },
  a: (c) => { const l = others(c), all = l.map((p) => p.name); const done = (c2, say) => { c2.oath3 = { y: c2.year, with: all, say }; others(c2).forEach((p) => warm(c2, p, 14)); chron(c2, { cat: "people", big: true, line: c2.name, txt: c2.name + ", " + all.join(" and ") + " swear the oath of the three clans." }); };
    return [
      { t: "Say the words exactly as they are", s: "You learn a technique for three people.", e: (c2, L) => { done(c2, "words"); P(L, "You and " + l.map((p) => F(p.name)).join(" and ") + " swore the oath of the three clans, word for word, as your parents had. You can use the formation of the three clans now when they are with you.", "e"); } },
      { t: "Add something of your own", s: "Your parents will not like it, and your friends will.", e: (c2, L) => { done(c2, "own"); others(c2).forEach((p) => warm(c2, p, 6)); c2.clanStanding = cl((c2.clanStanding || 0) - 3); P(L, "You swore the oath, and then you added that none of the three will ever be sent somewhere alone. It was not in the text. " + F(l[0].name) + " said it after you at once, and all three clans have had to accept it.", "e"); } },
    ]; } } });
keepMove("Formation of the Three Clans", { kind: "tai", pow: 64, cost: 20, roles: ["pin", "crack"], aim: { r: 3, a: "one", s: 0, sight: true, on: "foe" } }, "A shadow holds them, a voice inside their head distracts them, and then something very heavy arrives.", { once: 1 });
provide("oathMoves", (c) => (sworn(c).length ? [{ ...MOVES["Formation of the Three Clans"] }] : []));
onHeir("the oath", (old, nc) => { nc.oath3 = null; if (old.oath3 && ofThree(nc)) nc.oathBefore = { by: old.name, y: old.oath3.y }; });
