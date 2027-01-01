/* What a finished clan goal opens for later lives (goals.js keeps which ones are finished, for the whole browser and not for one life).
   Each is offered on the creation screen, in the box about the clan, and does nothing unless it is switched on there: draft.opened
     n, d       what it is, in the creation screen's words        need(d)  why it cannot be used with these choices
     begin(c)   what it changes when the life begins              keep(c)  what it changes when the clan's own system begins */
import { P, cl, learn, pick, randName } from "../core/helpers.js";
import { CLANS } from "../data/villages.js";
import { VILLAGE_FELL } from "../data/founded.js";
import { realm } from "../clans/realm.js";
import { openings } from "./goals.js";
import { eraSpan } from "../world/kagelines.js";
import { onHeir, onYear, provide } from "./registry.js";

export const OPENED = {
  Inuzuka: { n: "Your dog can speak", d: "It tells you what it smells and hears, and finds people one step better than other dogs.", keep: (c) => { c.keep.talks = c.year; } },
  Hyuga: { n: "Nobody is sealed anymore", d: "There are still two houses, and neither gives the other orders by force.", keep: (c) => { c.keep.free = c.year; c.keep.sealed = false; c.keep.grudge = 10; } },
  Uchiha: { n: "The village trusts the Uchiha", d: "The village's trust in the clan starts at 75 instead of 50.", keep: (c) => { c.keep.t = Math.max(75, c.keep.t || 0); } },
  Senju: { n: "The Senju took you in", d: "You are not a Senju by birth. You keep a family name of your own and have no Wood Release, so that the clan costs no points. They teach you like one of theirs.", begin: (c) => { const own = c.name.split(" "); if (own.length < 2 || own[own.length - 1] === "Senju") c.name = own[0] + " " + randName("m").split(" ").pop(); c.family = c.name.split(" ").pop(); c.kg = null; c.takenIn = c.year; } },
  Uzumaki: { n: "The village of whirlpools has been rebuilt", d: "Uzushiogakure is a real village again, and the Uzumaki are a strong clan.", need: (d) => (d.village !== "uzu" ? "Choose Uzushiogakure as your home to use it" : eraSpan(d.era).from - 12 < VILLAGE_FELL.uzu ? "In this era the village has not been destroyed yet" : null), begin: (c) => { const R = realm(c); if (!(R.saved || []).includes("Uzumaki")) R.saved = (R.saved || []).concat("Uzumaki"); if (R.k.Uzumaki) R.k.Uzumaki.p = 66; } },
  Nara: { n: "You learn to heal", d: "You grow up with the family's finished medicine book. Control and Intellect start higher, and you learn the Mystical Palm as a Genin.", begin: (c) => { ["con", "int"].forEach((k) => { c.stats[k] = cl(c.stats[k] + 5); }); } },
  Akimichi: { n: "The red pill no longer kills", d: "You can take all three pills without risking your life.", keep: (c) => { c.keep.safe = c.year; } },
  Yamanaka: { n: "You help at the ward", d: "From fourteen on you look after one patient at the ward for shinobi whose minds were hurt.", begin: () => {} },
};
/* { n, d, by, y, need } of the clan that is being chosen, or null */
export function openTo(d) { const D = OPENED[d.clan], o = D && openings()[d.clan]; return D && o ? { ...D, id: d.clan, by: o.by, y: o.y, no: D.need ? D.need(d) : null } : null; }
export const boneless = (d) => d.clan === "Kaguya" && !!d.boneless;
export const isOpen = (d) => { const o = openTo(d); return !!o && !o.no && !!(d.opened || {})[d.clan]; };
/* the clan as it counts for the points: whoever the Senju took in has no bloodline to pay for, and neither has a Kaguya who was born without the release */
export const clanOfDraft = (d) => { const x = CLANS.find((q) => q.n === d.clan); return x && ((d.clan === "Senju" && isOpen(d)) || boneless(d)) ? { ...x, kg: null } : x; };
export function openStart(c, d) { if (!d || !isOpen(d) || c.clan !== d.clan) return; c.opened = { ...(c.opened || {}), [c.clan]: c.year }; const D = OPENED[c.clan]; if (D.begin) D.begin(c); }
provide("keepOpened", (c) => { const D = (c.opened || {})[c.clan] && OPENED[c.clan]; if (D && D.keep && c.keep) D.keep(c); });
onHeir("what was open to the family", (old, nc) => { if (!old.opened || nc.clan !== old.clan) return; nc.opened = { ...old.opened }; const D = OPENED[nc.clan]; if (D && nc.keep && ["Inuzuka", "Akimichi"].includes(nc.clan)) D.keep(nc); });

/* the patient at the ward, and the healer's first technique */
const WARD = [
  (n) => "Your first patient at the ward is " + n + ", who has not spoken since a mission six years ago. You sat beside the bed for an hour, and nothing happened.",
  (n) => n + " wrote you a note today. It says: “Please close the window at night.” You have closed it every night since.",
  (n) => n + " told you what happened on that mission. You did not look into anybody's mind for it. You only had to wait for three years.",
  (n) => n + " went home from the ward this spring, and comes back once a month to play shogi with the others.",
];
onYear("what an earlier family has made possible", (c, L) => {
  if (c.watching || c.alive === false || !c.opened) return;
  if (c.opened.Nara && c.clan === "Nara" && c.rank >= 2 && !c.opened.palm) { c.opened.palm = c.year; if (!c.jutsu.includes("Mystical Palm Jutsu")) learn(c, L, "Mystical Palm Jutsu", "The family's medicine book is finished, and you have read it since you were small. You can use the Mystical Palm now, which closes wounds."); }
  if (c.opened.Yamanaka && c.clan === "Yamanaka" && c.age >= 14 && !c.rogue) { const w = c.opened.ward || (c.opened.ward = { n: randName(pick(["m", "f"])), k: 0, y: c.year }); if (w.k < WARD.length && c.year >= w.y) { P(L, WARD[w.k](w.n), w.k > 1 ? "e" : "g"); w.k += 1; w.y = c.year + 2; if (w.k === WARD.length) c.standing = cl((c.standing || 0) + 8); } }
});
