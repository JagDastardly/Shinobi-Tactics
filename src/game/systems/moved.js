/* Somebody moves to another village, with permission and with papers. The people at home do not all take it well, and the first evening somewhere else is long.
     movedAway(c, L, from, to)   asked by actions/rogue.js, emigrate, when everything is settled */
import { VILLAGES } from "../data/villages.js";
import { P, cl, pick } from "../core/helpers.js";
import { firstName } from "../core/text.js";
import { likeFolk } from "../world/friction.js";
import { villageExists } from "../world/kagelines.js";
import { remember } from "../world/memory.js";
import { cut, place } from "./cuts.js";
import { everyPeer, jot, living } from "./peers.js";
import { ask, provide } from "./registry.js";

const nameAt = (c, vid) => { const v = VILLAGES.find((x) => x.id === vid) || {}; return villageExists(c, vid) ? v.name : "the " + (v.land || "road"); };
export function movedAway(c, L, from, to) {
  everyPeer(c).forEach((p) => { if (!p.vid && !p.rogue) p.vid = from; }); /* they stay where they are */
  const l = everyPeer(c).filter((p) => living(p) && !p.rogue && !p.st && p.vid === from).sort((a, b) => (b.rel || 0) - (a.rel || 0)), dear = l.filter((p) => (p.rel || 0) >= 55).slice(0, 3), sour = l.filter((p) => (p.rel || 0) < 35 && p.temper && ["loyal", "stubborn", "jealous"].includes(p.temper))[0], F = [], old = nameAt(c, from), now = nameAt(c, to);
  dear.forEach((p) => { p.rel = cl(p.rel - 9); remember(c, p.name, "You moved to " + now + ", and wrote for a while", -2); if (p.log) jot(c, p, "said goodbye to " + c.name + ", who moved to " + now, "n"); }); if (sour) { sour.rel = cl((sour.rel || 20) - 12); remember(c, sour.name, "You left us for another headband", -5); }
  const D = dear[0], cast = { ...(D ? { d: { n: D.name, own: 1 } } : {}), g: { n: "The guard", g: pick(["m", "f"]), vid: to, nin: 1, age: 34 } };
  F.push({ txt: D ? firstName(D.name) + " walks with you as far as the last bridge, and carries your bag. “You'll write,” " + firstName(D.name) + " says. It is not a question." + (dear[1] ? " " + firstName(dear[1].name) + " has sent something to eat for the way." : "") : "Nobody has come to the gate of " + old + ". The guard looks at your papers, stamps them, and wishes you a good journey.", pic: place(D ? "land bridge|dawn||me 400 sad pack,d 560 < sad|" : "land gate|dawn||me 420 thinking pack,guard 640 < rest|", from), k: "n" });
  if (sour) F.push({ txt: "“So it was only a headband to you,” says " + firstName(sour.name) + " in the street, loud enough for everybody.", pic: place("land village|dawn||me 330 ashamed,s 640 < angry|", from), k: "b" }); if (sour) cast.s = { n: sour.name, own: 1 };
  F.push({ txt: "The guard in " + now + " reads your name twice, and then once more, aloud. “From " + old + ",” he says. On the first evening you sit in an empty room, and listen to a street whose sounds you do not know yet.", pic: place("home|night||me 500 thinking sit|", to), k: "n" });
  cut(c, { k: "moved", t: "Another Village", head: now, s: { cast, y: c.year, k: "moved" }, frames: F }); likeFolk(c, to, 3, "you came with papers, and asked properly"); if (dear.length) P(L, "You have left " + dear.map((p) => firstName(p.name)).join(dear.length > 2 ? ", " : " and ") + " behind in " + old + ". You can still write to them.", "n"); void ask;
}
provide("movedAway", movedAway);
