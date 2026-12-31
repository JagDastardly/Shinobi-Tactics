/* Who asks for a mission, and who stands in the way (data/sides.js). The rest is systems/cases.js.
     sidesFor(c, x)              chooses them: the client from your land or another one, the opponent from the villages with which it is bad already, or somebody without a village
     factsOfSides(c, q)          what the texts of such a mission may use
     sideNote(c, q)              what the card says about it: who will mind
     sidesDone(c, L, q, how, b)  what it does to the two villages and to how the people of the land see you */
import { pick, roll } from "../core/helpers.js";
import { moved } from "../core/mind.js";
import { DISPUTES, GOODS } from "../data/disputes.js";
import { SIDED } from "../data/sides.js";
import { freshName } from "../data/shinobi.js";
import { alive, frictionOf, likeFolk, pairsOf, press } from "../world/friction.js";
import { vName2 } from "../world/incidents.js";
import { landOf } from "../world/lands.js";

const CLIENT = { merchant: (c, v) => ["a merchant", freshName(c, null)], town: (c, v) => [pick(["a mayor", "a village elder", "a farmer"]), freshName(c, null)], temple: () => [pick(["the monks", "a temple"]), null], daimyo: () => ["the daimyo's office", null], company: () => [pick(["a trading company", "a mining company"]), null], family: (c) => ["a family", freshName(c, null)], kage: () => ["your Kage", null] };
const OTHER = { bandits: ["a gang of bandits", "the gang"], smugglers: ["a gang of smugglers", "the gang"], company: ["a rival company with hired swords", "the hired swords"], rogues: ["two missing-nin", "one of the missing-nin"] };
const WEIGHT = { D: 1, C: 3, B: 6, A: 10, S: 15 };
export const isSided = (x) => !!x && !!x.who;
/* a village where it is bad already is more often on the other side. Mission after mission against the same one adds up, and that is meant to be seen */
export function sidesFor(c, x) {
  const home = c.village, L = pairsOf(c, home).filter((p) => !(c.razed || []).includes(p.v.name)), only = x.foe === "village", kinds = only ? ["village"] : x.foe, k = kinds.includes("village") && L.length && (only || roll(x.r === "C" ? 40 : 62)) ? "village" : pick(kinds.filter((q) => q !== "village"));
  const at = (() => { let r = Math.random() * L.reduce((a, p) => a + 6 + p.F.n, 0); for (const p of L) { r -= 6 + p.F.n; if (r < 0) return p.v.id; } return L.length ? L[0].v.id : null; })(), w = pick(x.who), o = CLIENT[w](c, home), land = w === "kage" || roll(76) ? home : (pick(alive(c).filter((v) => v.id !== at)) || { id: home }).id;
  return { k: w, role: o[0], n: o[1], land, foe: k, vid: k === "village" ? at : null };
}
export const canSide = (c) => !c.rogue && pairsOf(c, c.village).length > 0;
export function factsOfSides(c, q) {
  const S = q.sides || {}, V = S.vid, D = DISPUTES.filter((d) => [d.a, d.b].includes(V) && [d.a, d.b].includes(S.land)), g = GOODS[S.land] || GOODS.konoha, name = q.by || S.role; if (!S.k) return {};
  return { cl: q.by || S.role.replace(/^./, (t) => t.toUpperCase()), who: name, foe: V ? "a team from " + vName2(V) : (OTHER[S.foe] || OTHER.bandits)[0], fo: V ? "their team" : (OTHER[S.foe] || OTHER.bandits)[1], vn: V ? vName2(V) : null, land: landOf(S.land), fl: landOf(V || S.land), good: String(g.has).split(" and ")[0], what: D[0] ? D[0].n : "the border" };
}
export function sideNote(c, q) { const S = q.sides; if (!S) return null; const x = SIDED.find((m) => m.id === q.id) || {}; if (!S.vid) return { t: "Against " + (OTHER[S.foe] || OTHER.bandits)[0] + ". No village will mind.", vid: null }; const F = frictionOf(c, c.village, S.vid); return { t: (x.with ? "Together with " : "Against ") + vName2(S.vid) + ". " + (F.n >= 80 ? "The two villages are close to war" : F.n >= 60 ? "The two villages are enemies by now" : F.n >= 40 ? "There is tension between the two villages" : F.n >= 20 ? "The two villages do not trust each other" : "The two villages have no quarrel") + (x.peace && x.peace < -6 && F.n >= 20 ? ". If this goes well, it gets better." : F.n >= 60 ? ". This mission could make it much worse." : F.n >= 40 ? ". Every mission against each other makes it a little worse." : F.n >= 20 ? ". One mission will not change that." : "."), vid: S.vid, n: F.n }; }
/* what one way of doing it means between the two villages. Missions on which both work together leave no trace of that kind */
export const noise = (q, way) => { const S = q.sides, x = S && S.vid && SIDED.find((m) => m.id === q.id), l = ((way || [])[5] || {}).loud; return !x || x.with || l === undefined ? "" : l <= 0.45 ? ". Hardly any trouble with " + vName2(S.vid) : l >= 1.5 ? ". A lot of trouble with " + vName2(S.vid) : ""; };
const loudOf = (q) => { const x = SIDED.find((m) => m.id === q.id); if (!x || !(q.took || []).length) return 1; if (q.louds) return q.louds.length ? q.louds.reduce((a, n) => a + n, 0) / q.louds.length : 1; return q.took.reduce((a, i, s) => a + ((((x.steps[s] || {}).a || [])[i] || [])[5] || {}).loud || 0, 0) / q.took.length; };
export function sidesDone(c, L, q, how, b) {
  const S = q.sides, x = SIDED.find((m) => m.id === q.id); if (!S || !x || c.rogue) return; const w = WEIGHT[x.r] || 3, loud = Math.max(0.15, loudOf(q)), good = how === "good" ? 1 : how === "mixed" ? 0.4 : -0.5; likeFolk(c, S.land, good * (S.k === "kage" ? 1 : 3 + w * 0.5), good > 0 ? "You did a job for " + (q.by || S.role) + " near " + q.pl : "A job for " + (q.by || S.role) + " went wrong");
  if (S.vid) { const hit = (x.with ? 0 : w * loud * (how === "bad" ? 1.15 : 1)) + (b && b.win && !x.with ? 3 : 0), mend = x.peace ? (how === "good" ? x.peace : how === "mixed" ? x.peace * 0.4 : Math.abs(x.peace) * 0.6) : 0; if (hit) press(c, c.village, S.vid, hit, loud < 0.45 ? "something happened near " + q.pl + ", and nobody can prove who it was" : "your team was working against theirs near " + q.pl, { by: c.name }); if (mend) press(c, c.village, S.vid, mend, mend < 0 ? "you worked together near " + q.pl : "it went wrong near " + q.pl + ", and each side blames the other", { by: c.name, grave: 1 }); if (mend < 0) moved(c, "trust", 0.4, "You worked together with " + vName2(S.vid) + " near " + q.pl); }
}
