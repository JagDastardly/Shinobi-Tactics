/* The pages of the Bingo Book, written from what somebody has really done: how they fight, what works against them, what they are like,
   and what a hunter ought to know. A weakness is only on a page if somebody fought them and lived.
     pageOf(c)            your own page           pageNamed(c, id)   somebody the world knows          */

import { MOVES } from "../data/jutsu.js";
import { partsOf, weakTo } from "../data/natures.js";
import { NAMED } from "../data/shinobi.js";

import { NINDO } from "../data/nindo.js";
import { powersOf } from "../core/growth.js";
import { firstName } from "../core/text.js";

const F = (n) => firstName(n || ""), and = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);
const WAY = { nin: "from a distance, with ninjutsu", tai: "close up, with fists and feet", ken: "close up, with a blade", gen: "with illusions", wep: "with thrown weapons and tools", heal: "defensively, and heals between blows", buff: "defensively" };
const release = (n) => (/Release$/.test(n) ? n : n + " Release"), he = (g) => (g === "f" ? ["She", "her", "her"] : g === "m" ? ["He", "him", "his"] : ["They", "them", "their"]);
const leans = (kinds) => { const n = {}; kinds.forEach(([k, w]) => { if (k !== "buff" || kinds.length < 2) n[k] = (n[k] || 0) + w; }); return Object.keys(n).sort((a, b) => n[b] - n[a]).slice(0, 2); };
const how = (kinds) => { const [a, b] = leans(kinds); return a ? "Fights " + WAY[a] + (b && b !== "buff" && b !== a ? ", and also " + WAY[b] : "") + "." : null; };
const weak = (natures) => { const own = new Set(natures.flatMap(partsOf)), w = [...new Set(natures.flatMap((n) => weakTo(n)))].filter((x) => !own.has(x)); return w; };

export function pageOf(c) {
  const o = [], [He, him, his] = he(c.gender), best = (c.jutsu || []).map((n) => MOVES[n]).filter(Boolean).sort((a, b) => (b.tier || 0) - (a.tier || 0)).slice(0, 6), nats = (c.natures || []).slice(0, 3);
  const h = how(best.map((m) => [m.kind, m.tier || 1])); if (h) o.push(h + (nats.length ? " Has been seen using " + and(nats.map(release)) + "." : ""));
  if (best[0] && best[0].tier >= 4) o.push("The technique that most witnesses describe is " + best[0].name + ".");
  const pw = powersOf(c).map((x) => x[1]); if (pw.length) o.push("Known powers: " + and(pw.slice(0, 3).map((x) => (/^(First|Second) state$/.test(x) ? "a curse mark" : / open$/.test(x) ? "some of the Eight Gates" : x))) + "." + (c.eye && c.eye.t && c.rank >= 3 ? " The eyes are worth more than the rest of the page, so the bounty is only paid for a body that still has them." : ""));
  const lost = Object.values(c.met || {}).reduce((a, m) => a + (m.l || 0), 0); if (lost > 0 && nats.length) { const w = weak(nats); if (w.length) o.push("Somebody who beat " + him + " reports that " + and(w.slice(0, 2).map(release)) + (w.length > 1 ? " work" : " works") + " well."); } else if ((c.wins || 0) >= 5) o.push("Nobody has reported a weakness. " + (c.wins >= 25 ? "Nobody we sent has been able to." : "We are still asking."));
  const sp = Array.isArray(c.spared) ? c.spared.length : c.spared || 0, k = c.kills || 0; if (sp >= 3 && sp > k / 3) o.push("Has let " + sp + " beaten opponents go. If you are losing, give up in time."); else if (k >= 25) o.push("Has killed " + k + " people that we know of, and does not take prisoners often."); else if (k === 0 && (c.wins || 0) >= 8) o.push("Has never killed anybody, as far as we know.");
  const w = c.nindo && !c.nindo.broken && NINDO[c.nindo.id]; if (w) o.push("Is known to live by a rule, " + w.n + ", and has kept to it so far.");
  if (c.rogue) o.push("Left " + his + " village and has not gone back."); else if (c.rank >= 6) o.push("Leads a village. An attack on " + him + " is an act of war."); if (c.beast) o.push("Is the host of " + c.beast.name + ". Do not fight " + him + " near a town."); return o.slice(0, 6);
}
/* a name that everybody knows. met: somebody from your side has fought them and lived, and that may be you */
export function pageNamed(c, id) {
  const n = NAMED[id]; if (!n) return []; const o = [], kinds = (n.moves || []).map((m) => [m[2] || "nin", m[1] || 0.5]), h = how(kinds); if (h) o.push(h + (n.nature ? " Uses " + release(n.nature) + "." : ""));
  if (n.sig) o.push("Best known for " + (Array.isArray(n.sig) ? n.sig[0] : n.sig) + "."); const met = !!(c.met || {})[id] || (c.defeated || []).includes(n.name);
  const w = n.nature ? weak([n.nature]) : []; if (w.length) o.push(met ? "Somebody who fought " + F(n.name) + " and lived says that " + and(w.slice(0, 2).map(release)) + (w.length > 1 ? " work" : " works") + " well." : "Nobody who found out what works against " + F(n.name) + " has reported it."); return o;
}
